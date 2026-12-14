import React, { useMemo, useState } from "react";
import { SYNTHETIC_DATA } from "./data/syntheticData";
import { INITIAL_NOTIFICATIONS, INITIAL_THREADS } from "./data/workspaceData";
import { KnowledgeGraphEngine } from "./engine/graphEngine";
import {
  generateOptionalSummaryNote,
  parseNaturalQuery,
  ParsedNaturalQuery
} from "./engine/nlParser";
import {
  AnyGraphNode,
  AppNotification,
  AssignmentStatus,
  CandidateMatch,
  DemandNode,
  EmployeeNode,
  MessageThread,
  UserSession
} from "./types";
import { LoginView } from "./components/LoginView";
import { ColumnGraph } from "./components/ColumnGraph";
import { PeopleView } from "./components/PeopleView";
import { AddProfileView } from "./components/AddProfileView";
import { SkillGapsView } from "./components/SkillGapsView";
import { ProfileSettingsModal } from "./components/ProfileSettingsModal";
import { NotificationsPopover } from "./components/NotificationsPopover";
import { MessagesView } from "./components/MessagesView";
import { GuidedTour, getTourStepsForRole } from "./components/GuidedTour";

type ActiveTab = "matchmaker" | "talent" | "ingest" | "insights" | "messages";

const SESSION_KEY = "bench_staffing_session";
const GEMINI_KEY = "talentkg_gemini_key";

function buildPlainEnglishFit(res: CandidateMatch): string {
  const parts: string[] = [];
  if (res.domainMatched && res.domainProjects.length > 0) {
    const p = res.domainProjects[0];
    parts.push(`Worked on ${p.projectLabel} (${p.domainLabel})`);
  }
  if (res.adjacentMatches.length > 0) {
    const adjText = res.adjacentMatches
      .slice(0, 2)
      .map((a) => `${a.employeeSkillLabel} covers ${a.requiredLabel}`)
      .join(", ");
    parts.push(`transferable via ${adjText}`);
  }
  if (res.daysUntilAvail <= 0) {
    parts.push("available immediately");
  }
  if (parts.length === 0) return res.employee.bio;
  const sentence = parts.join("; ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1) + ".";
}

export const App: React.FC = () => {
  const [session, setSession] = useState<UserSession | null>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY);
      return saved ? (JSON.parse(saved) as UserSession) : null;
    } catch {
      return null;
    }
  });

  const engine = useMemo(() => new KnowledgeGraphEngine(SYNTHETIC_DATA), []);
  const [dataVersion, setDataVersion] = useState(0);

  const [activeTab, setActiveTab] = useState<ActiveTab>("matchmaker");
  const [mode, setMode] = useState<"demand" | "nl" | "ego">("demand");
  const [activeDemandId, setActiveDemandId] = useState<string>(SYNTHETIC_DATA.DEMANDS[0].id);
  const [nlResult, setNlResult] = useState<ParsedNaturalQuery | null>(null);
  const [nlInput, setNlInput] = useState("");
  const [egoCenterId, setEgoCenterId] = useState<string | null>(null);
  const [focusedEmployeeId, setFocusedEmployeeId] = useState<string | null>(null);
  const [inspectedNode, setInspectedNode] = useState<AnyGraphNode | null>(null);

  const [includeAdjacent, setIncludeAdjacent] = useState(true);
  const [maxDays, setMaxDays] = useState<number | null>(null);
  const [locationFilter, setLocationFilter] = useState("All");

  const [hrStatuses, setHrStatuses] = useState<Record<string, AssignmentStatus>>({});
  const [toast, setToast] = useState<string | null>(null);

  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [showNotifPopover, setShowNotifPopover] = useState(false);

  const [threads, setThreads] = useState<MessageThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>(INITIAL_THREADS[0].id);

  const [showShortlistModal, setShowShortlistModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [roleSearch, setRoleSearch] = useState("");
  const [geminiKey, setGeminiKey] = useState(() => localStorage.getItem(GEMINI_KEY) || "");
  const [llmMemo, setLlmMemo] = useState<string | null>(null);
  const [draftingMemo, setDraftingMemo] = useState(false);

  const showToastMessage = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const pushNotification = (notif: Omit<AppNotification, "id" | "timeLabel" | "read">) => {
    setNotifications((prev) => [
      {
        ...notif,
        id: `notif_${Date.now()}`,
        timeLabel: "Just now",
        read: false
      },
      ...prev
    ]);
  };

  const scope = useMemo(() => {
    if (!session) return null;
    return engine.getAccessScope(session);
  }, [engine, session, dataVersion]);

  const handleLogin = (user: UserSession) => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    setSession(user);
    const nextScope = engine.getAccessScope(user);
    setMode("demand");
    setActiveDemandId(nextScope.visibleDemands[0]?.id || SYNTHETIC_DATA.DEMANDS[0].id);
    setFocusedEmployeeId(null);
    setInspectedNode(null);
    setActiveTab("matchmaker");
    setShowNotifPopover(false);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setSession(null);
    setShowNotifPopover(false);
    setShowProfileModal(false);
  };

  const visibleDemands = scope ? scope.visibleDemands : engine.demands;

  const filteredDemands = useMemo(() => {
    const q = roleSearch.trim().toLowerCase();
    if (!q) return visibleDemands;
    return visibleDemands.filter((dem) => {
      const domLabel = dem.domain ? engine.nodes.get(dem.domain)?.label || "" : "";
      const skillText = dem.requiredSkills
        .map((id) => engine.nodes.get(id)?.label || id)
        .join(" ");
      const hay = `${dem.label} ${dem.client} ${domLabel} ${skillText}`.toLowerCase();
      return hay.includes(q);
    });
  }, [visibleDemands, roleSearch, engine]);

  const activeSpec: DemandNode = useMemo(() => {
    if (mode === "nl" && nlResult) return nlResult.spec;
    return visibleDemands.find((d) => d.id === activeDemandId) || visibleDemands[0];
  }, [visibleDemands, mode, nlResult, activeDemandId]);

  const rankedMatches = useMemo(() => {
    if (!scope) return [];
    return engine.scoreCandidates(activeSpec, {
      includeAdjacent,
      maxDays,
      location: locationFilter,
      allowedEmployeeIds: scope.allowedEmployeeIds
    });
  }, [engine, scope, dataVersion, activeSpec, includeAdjacent, maxDays, locationFilter]);

  const effectiveFocusedId = useMemo(() => {
    if (focusedEmployeeId && rankedMatches.some((r) => r.employee.id === focusedEmployeeId)) {
      return focusedEmployeeId;
    }
    return rankedMatches[0]?.employee.id || null;
  }, [focusedEmployeeId, rankedMatches]);

  const activeSubgraph = useMemo(() => {
    if (!scope) return { nodes: [], edges: [] };
    if (mode === "ego" && egoCenterId) {
      return engine.buildEgoSubgraph(egoCenterId, 2, scope);
    }
    return engine.buildMatchSubgraph(activeSpec, rankedMatches, 5, effectiveFocusedId, scope);
  }, [engine, scope, dataVersion, mode, egoCenterId, activeSpec, rankedMatches, effectiveFocusedId]);

  const visibleThreads = useMemo(() => {
    if (!session || !scope) return [];
    if (session.role === "HR") return threads;
    if (session.role === "DM") {
      const allowedNames = new Set(scope.visibleEmployees.map((e) => e.label.toLowerCase()));
      return threads.filter(
        (t) =>
          t.participantRole === "HR" ||
          allowedNames.has(t.participantName.toLowerCase())
      );
    }
    // CONSULTANT only sees HR & Delivery Manager threads, never other engineers
    return threads.filter(
      (t) => t.participantRole === "HR" || t.participantRole === "DM"
    );
  }, [threads, session, scope]);

  const shortlistedIds = Object.keys(hrStatuses).filter(
    (id) => scope?.allowedEmployeeIds.has(id)
  );
  const stats = engine.getStats();

  const roleNotifications = useMemo(() => {
    if (!session) return [];
    return notifications.filter((n) => n.targetRoles.includes(session.role));
  }, [notifications, session]);

  const unreadNotifCount = roleNotifications.filter((n) => !n.read).length;
  const unreadMessageCount = visibleThreads.reduce((acc, t) => acc + t.unreadCount, 0);

  const handleSearchSubmit = (e: React.FormEvent, overrideText?: string) => {
    e.preventDefault();
    const query = (overrideText ?? nlInput).trim();
    if (!query) return;
    const parsed = parseNaturalQuery(query, engine);
    setMode("nl");
    setNlResult(parsed);
    setLlmMemo(null);
    setFocusedEmployeeId(null);
    if (parsed.filters.maxDays != null) setMaxDays(parsed.filters.maxDays);
    if (parsed.filters.location) setLocationFilter(parsed.filters.location);
  };

  const handleCycleStatus = (emp: EmployeeNode, nextStatus?: AssignmentStatus) => {
    if (!session) return;
    setHrStatuses((prev) => {
      const updated = { ...prev };
      const current = updated[emp.id];
      if (nextStatus) {
        updated[emp.id] = nextStatus;
        showToastMessage(`${emp.label} marked as ${nextStatus}`);
        pushNotification({
          targetRoles: ["HR", "DM", "CONSULTANT"],
          title: `Pipeline update: ${nextStatus}`,
          body: `${session.name} (${session.role}) updated ${emp.label} to ${nextStatus} for ${activeSpec.label}.`,
          category: "pipeline",
          actionTab: "matchmaker",
          relatedDemandId: activeSpec.id
        });
      } else if (!current) {
        updated[emp.id] = "Shortlisted";
        showToastMessage(
          session.role === "DM"
            ? `Requested ${emp.label} for HR review`
            : `Added ${emp.label} to shortlist`
        );
        pushNotification({
          targetRoles: ["HR", "DM"],
          title: session.role === "DM" ? "DM staffing request" : "Candidate shortlisted",
          body: `${session.name} shortlisted ${emp.label} for ${activeSpec.label}.`,
          category: "pipeline",
          actionTab: "matchmaker",
          relatedDemandId: activeSpec.id
        });
      } else {
        delete updated[emp.id];
        showToastMessage(`Removed ${emp.label} from shortlist`);
      }
      return updated;
    });
  };

  const handleOpenChatWithPerson = (emp: EmployeeNode) => {
    const existing = visibleThreads.find(
      (t) => t.participantName.toLowerCase() === emp.label.toLowerCase()
    );
    if (existing) {
      setThreads((prev) =>
        prev.map((t) => (t.id === existing.id ? { ...t, unreadCount: 0 } : t))
      );
      setActiveThreadId(existing.id);
      setActiveTab("messages");
      return;
    }

    const newThread: MessageThread = {
      id: `thr_${Date.now()}`,
      title: `${emp.label} — ${activeSpec.label}`,
      participantName: emp.label,
      participantTitle: `${emp.role} · ${emp.location}`,
      participantRole: "CONSULTANT",
      linkedDemandId: activeSpec.id !== "nl_query_active" ? activeSpec.id : undefined,
      unreadCount: 0,
      online: true,
      messages: [
        {
          id: `msg_${Date.now()}`,
          senderId: session?.id || "sys",
          senderName: session?.name || "System",
          senderRole: session?.role || "HR",
          text: `Started a staffing thread regarding ${activeSpec.label}.`,
          timestamp: "Now",
          attachedRoleLabel: activeSpec.label
        }
      ]
    };
    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
    setActiveTab("messages");
  };

  const handleSendMessage = (
    threadId: string,
    text: string,
    attachedRoleLabel?: string
  ) => {
    if (!session) return;
    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unreadCount: 0,
              messages: [
                ...t.messages,
                {
                  id: `m_${Date.now()}`,
                  senderId: session.id,
                  senderName: session.name,
                  senderRole: session.role,
                  text,
                  timestamp: nowTime,
                  attachedRoleLabel
                }
              ]
            }
          : t
      )
    );
    showToastMessage("Message sent");
  };

  const handleCreateThread = (
    participantName: string,
    participantTitle: string,
    linkedDemandId?: string
  ) => {
    if (!session) return;
    const demandLabel = linkedDemandId
      ? visibleDemands.find((d) => d.id === linkedDemandId)?.label
      : undefined;
    const newThread: MessageThread = {
      id: `thr_${Date.now()}`,
      title: demandLabel ? `${participantName} — ${demandLabel}` : participantName,
      participantName,
      participantTitle,
      participantRole: "CONSULTANT",
      linkedDemandId,
      unreadCount: 0,
      online: true,
      messages: [
        {
          id: `m_${Date.now()}`,
          senderId: session.id,
          senderName: session.name,
          senderRole: session.role,
          text: demandLabel
            ? `Hi ${participantName.split(" ")[0]}, reaching out regarding ${demandLabel}.`
            : `Hi ${participantName.split(" ")[0]}, connecting with you here.`,
          timestamp: "Now",
          attachedRoleLabel: demandLabel
        }
      ]
    };
    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
  };

  const handleSaveProfile = (updated: UserSession, nextGeminiKey: string) => {
    setSession(updated);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(updated));
    setGeminiKey(nextGeminiKey);
    if (nextGeminiKey) localStorage.setItem(GEMINI_KEY, nextGeminiKey);
    else localStorage.removeItem(GEMINI_KEY);

    if (updated.linkedEmployeeId) {
      const emp = engine.employees.find((e) => e.id === updated.linkedEmployeeId);
      if (emp) {
        emp.label = updated.name;
        emp.role = updated.title;
        emp.location = updated.location;
        emp.bio = updated.bio;
        emp.utilization = updated.availabilityStatus === "Available" ? 0 : emp.utilization;
        setDataVersion((v) => v + 1);
      }
    }

    setShowProfileModal(false);
    showToastMessage("Profile & preferences saved");
  };

  const handleReset = () => {
    engine.reset();
    setDataVersion((v) => v + 1);
    setMode("demand");
    setActiveDemandId(visibleDemands[0]?.id || engine.demands[0].id);
    setNlResult(null);
    setNlInput("");
    setEgoCenterId(null);
    setFocusedEmployeeId(null);
    setInspectedNode(null);
    setHrStatuses({});
    setMaxDays(null);
    setLocationFilter("All");
    setIncludeAdjacent(true);
    setLlmMemo(null);
    setNotifications(INITIAL_NOTIFICATIONS);
    setThreads(INITIAL_THREADS);
    showToastMessage("Workspace data reset");
  };

  const handleDraftMemo = async () => {
    if (!geminiKey) return;
    setDraftingMemo(true);
    try {
      const memo = await generateOptionalSummaryNote(geminiKey, activeSpec.label, rankedMatches);
      setLlmMemo(memo);
    } catch (err) {
      alert("Could not draft summary: " + (err as Error).message);
    } finally {
      setDraftingMemo(false);
    }
  };

  if (!session || !scope) {
    return <LoginView onLogin={handleLogin} />;
  }

  const canManageRoles = session.role === "HR" || session.role === "DM";
  const canSeePeopleTab = session.role === "HR" || session.role === "DM";
  const hiddenUncovered = rankedMatches.filter(
    (r) => r.totalScore >= 60 && r.keywordTotalScore < 60
  ).length;

  const domainProjectsForConsultant = activeSpec.domain
    ? scope.visibleProjects.filter((p) => p.domain === activeSpec.domain)
    : scope.visibleProjects.slice(0, 4);

  const headerScopeText =
    session.role === "HR"
      ? `${scope.visibleEmployees.length} engineers · ${scope.visibleProjects.length} projects`
      : session.role === "DM"
      ? `${scope.visibleEmployees.length} team engineers · ${scope.visibleProjects.length} my projects`
      : `${scope.visibleProjects.length} projects · ${stats.skills} skills`;

  return (
    <div className="app-shell" onClick={() => setShowNotifPopover(false)}>
      <header className="topbar">
        <div className="brand">
          <div className="brand-dot-mark" />
          <div>
            <div className="brand-title">TalentMesh</div>
            <div className="brand-sub">Workforce Graph &amp; Role Alignment</div>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Primary views">
          <button
            className={`nav-tab ${activeTab === "matchmaker" ? "active" : ""}`}
            onClick={() => setActiveTab("matchmaker")}
          >
            Match &amp; Graph
          </button>
          {canSeePeopleTab && (
            <button
              className={`nav-tab ${activeTab === "talent" ? "active" : ""}`}
              onClick={() => setActiveTab("talent")}
            >
              {session.role === "DM" ? "My Engineers" : "People"}
            </button>
          )}
          {canManageRoles && (
            <button
              className={`nav-tab ${activeTab === "ingest" ? "active" : ""}`}
              onClick={() => setActiveTab("ingest")}
            >
              {session.role === "DM" ? "Add Role" : "Add Role / Bio"}
            </button>
          )}
          <button
            className={`nav-tab ${activeTab === "insights" ? "active" : ""}`}
            onClick={() => setActiveTab("insights")}
          >
            {session.role === "CONSULTANT" ? "Projects & Skills" : "Skill Gaps"}
          </button>
          <button
            className={`nav-tab ${activeTab === "messages" ? "active" : ""}`}
            onClick={() => setActiveTab("messages")}
          >
            Messages
            {unreadMessageCount > 0 && (
              <span className="tab-badge">{unreadMessageCount}</span>
            )}
          </button>
        </nav>

        <div className="topbar-right" onClick={(e) => e.stopPropagation()}>
          <span className="stat-pill">{headerScopeText}</span>

          <div style={{ position: "relative" }}>
            <button
              className="btn btn-dark-ghost btn-sm"
              onClick={() => setShowNotifPopover((s) => !s)}
              title="Notifications"
            >
              Alerts
              {unreadNotifCount > 0 && (
                <span className="badge-count badge-alert">{unreadNotifCount}</span>
              )}
            </button>
            {showNotifPopover && (
              <NotificationsPopover
                notifications={roleNotifications}
                onMarkAllRead={() =>
                  setNotifications((prev) =>
                    prev.map((n) =>
                      n.targetRoles.includes(session.role) ? { ...n, read: true } : n
                    )
                  )
                }
                onSelectNotification={(notif) => {
                  setNotifications((prev) =>
                    prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
                  );
                  if (notif.relatedDemandId && scope.allowedDemandIds.has(notif.relatedDemandId)) {
                    setMode("demand");
                    setActiveDemandId(notif.relatedDemandId);
                  }
                  if (notif.relatedThreadId) {
                    setActiveThreadId(notif.relatedThreadId);
                  }
                  if (notif.actionTab) {
                    if (notif.actionTab === "talent" && !canSeePeopleTab) {
                      setActiveTab("matchmaker");
                    } else {
                      setActiveTab(notif.actionTab);
                    }
                  }
                  setShowNotifPopover(false);
                }}
                onClose={() => setShowNotifPopover(false)}
              />
            )}
          </div>

          {session.role !== "CONSULTANT" && (
            <button className="btn btn-dark-ghost btn-sm" onClick={() => setShowShortlistModal(true)}>
              Shortlist <span className="badge-count">{shortlistedIds.length}</span>
            </button>
          )}

          <button
            className="hr-user-pill clickable"
            onClick={() => setShowProfileModal(true)}
            title="Open Profile Settings"
          >
            <span className={`role-badge role-badge-${session.role.toLowerCase()}`}>
              {session.role}
            </span>
            <span>{session.name}</span>
          </button>

          <button
            className="btn btn-dark-ghost btn-sm"
            onClick={() => {
              setTourStep(0);
              setActiveTab("matchmaker");
              setShowTour(true);
            }}
          >
            Guided Tour
          </button>
          <button className="btn btn-dark-ghost btn-sm" onClick={handleReset}>
            Reset
          </button>
          <button className="btn btn-dark-ghost btn-sm" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </header>

      {toast && <div className="toast-banner">{toast}</div>}

      {/* VIEW 1: Match & Graph (Column Only) */}
      {activeTab === "matchmaker" && (
        <main className="matchmaker-grid">
          <aside className="sidebar-left">
            <div className="panel-header">
              <span className="panel-title">
                {session.role === "DM" ? "My Open Roles" : "Open Roles"}
              </span>
              {canManageRoles && (
                <button className="btn btn-sm" onClick={() => setActiveTab("ingest")}>
                  + Add role
                </button>
              )}
            </div>

            <div className="role-search-box">
              <input
                type="text"
                value={roleSearch}
                onChange={(e) => setRoleSearch(e.target.value)}
                placeholder="Search roles, clients, or skills…"
                style={{ width: "100%" }}
              />
            </div>

            <div className="scroll-body">
              {filteredDemands.length === 0 ? (
                <div className="demand-card" style={{ cursor: "default", color: "var(--text-muted)" }}>
                  No roles match &ldquo;{roleSearch}&rdquo;.
                </div>
              ) : (
                filteredDemands.map((dem) => {
                  const domNode = dem.domain ? engine.nodes.get(dem.domain) : null;
                  const isActive = mode !== "nl" && activeSpec?.id === dem.id;
                  return (
                    <div
                      key={dem.id}
                      className={`demand-card ${isActive ? "active" : ""}`}
                      onClick={() => {
                        setMode("demand");
                        setActiveDemandId(dem.id);
                        setFocusedEmployeeId(null);
                        setInspectedNode(null);
                        setLlmMemo(null);
                      }}
                    >
                      <div className="demand-top">
                        <div className="demand-title">{dem.label}</div>
                        {dem.priority && (
                          <span className={`priority-pill priority-${dem.priority}`}>
                            {dem.priority}
                          </span>
                        )}
                      </div>
                      <div className="demand-meta">
                        {dem.client} · {domNode ? domNode.label : "Any industry"} · {dem.targetStartDate}
                      </div>
                      <div className="chip-row">
                        {dem.requiredSkills.map((sId) => (
                          <span key={sId} className="chip">
                            {engine.nodes.get(sId)?.label || sId}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="filters-box">
              <label className="toggle-line">
                <span>
                  <strong>Include related skills</strong>
                  <div className="filter-hint">e.g. Neo4j &rarr; Knowledge Graphs</div>
                </span>
                <input
                  type="checkbox"
                  checked={includeAdjacent}
                  onChange={(e) => setIncludeAdjacent(e.target.checked)}
                />
              </label>

              {session.role !== "CONSULTANT" && (
                <>
                  <div className="filter-row">
                    <div className="filter-label">
                      <span>Availability</span>
                      <span>
                        {maxDays === null ? "Any" : maxDays === 0 ? "Now" : `<= ${maxDays}d`}
                      </span>
                    </div>
                    <select
                      value={maxDays === null ? "any" : String(maxDays)}
                      onChange={(e) =>
                        setMaxDays(e.target.value === "any" ? null : parseInt(e.target.value, 10))
                      }
                    >
                      <option value="any">Any availability</option>
                      <option value="0">Available now</option>
                      <option value="15">Within 15 days</option>
                      <option value="30">Within 30 days</option>
                    </select>
                  </div>

                  <div className="filter-row">
                    <div className="filter-label">
                      <span>Location</span>
                    </div>
                    <select
                      value={locationFilter}
                      onChange={(e) => setLocationFilter(e.target.value)}
                    >
                      <option value="All">All locations</option>
                      <option value="Bengaluru">Bengaluru</option>
                      <option value="Hyderabad">Hyderabad</option>
                      <option value="Pune">Pune</option>
                      <option value="London">London</option>
                      <option value="New York">New York</option>
                      <option value="Toronto">Toronto</option>
                    </select>
                  </div>
                </>
              )}
            </div>
          </aside>

          {/* Center: Static Column Knowledge Graph */}
          <section className="graph-stage">
            <ColumnGraph
              subgraph={activeSubgraph}
              selectedId={inspectedNode?.id || (mode === "ego" ? egoCenterId : effectiveFocusedId)}
              onSelectNode={(n) => setInspectedNode(n)}
              isEgoMode={mode === "ego"}
              onBackToMatches={() => {
                setMode("demand");
                setInspectedNode(null);
              }}
              peopleColumnLabel={
                session.role === "CONSULTANT" ? "My Profile" : "Matched Engineers"
              }
            />

            {inspectedNode && (
              <div className="node-inspector">
                <div className="inspector-head">
                  <div>
                    <div className="inspector-type">{inspectedNode.type}</div>
                    <div className="inspector-title">{inspectedNode.label}</div>
                  </div>
                  <button
                    className="btn btn-sm btn-quiet"
                    onClick={() => setInspectedNode(null)}
                  >
                    ×
                  </button>
                </div>

                {inspectedNode.type === "Employee" ? (
                  <div className="inspector-body">
                    <div className="inspector-meta">
                      {inspectedNode.role} · {inspectedNode.location} · {inspectedNode.utilization}% utilized
                    </div>
                    <p>{inspectedNode.bio}</p>
                    <div>
                      <strong>Skills:</strong>{" "}
                      {inspectedNode.skills
                        .map((s) => engine.nodes.get(s.id)?.label || s.id)
                        .join(", ")}
                    </div>
                  </div>
                ) : (
                  <div className="inspector-body">
                    <p>
                      {"description" in inspectedNode && inspectedNode.description
                        ? inspectedNode.description
                        : "category" in inspectedNode
                        ? inspectedNode.category
                        : "client" in inspectedNode
                        ? inspectedNode.client
                        : inspectedNode.type}
                    </p>
                  </div>
                )}

                <div style={{ marginTop: 10, display: "flex", gap: 6 }}>
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => {
                      setMode("ego");
                      setEgoCenterId(inspectedNode.id);
                    }}
                  >
                    Focus connections
                  </button>
                  {inspectedNode.type === "Employee" && session.role !== "CONSULTANT" && (
                    <button
                      className="btn btn-sm"
                      onClick={() => handleOpenChatWithPerson(inspectedNode)}
                    >
                      Message
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Right Sidebar: Search & Role-Scoped Results */}
          <aside className="sidebar-right">
            <div className="nl-search-box">
              <form className="nl-input-row" onSubmit={(e) => handleSearchSubmit(e)}>
                <input
                  type="text"
                  value={nlInput}
                  onChange={(e) => setNlInput(e.target.value)}
                  placeholder="Search by skill, industry, or timing…"
                />
                <button type="submit" className="btn btn-primary">
                  Find
                </button>
              </form>
              <div className="prompt-chips">
                {[
                  "BFSI GenAI architects with Neo4j or AWS in 30 days",
                  "Available now Python and React TypeScript engineers",
                  "Healthcare LangGraph and FastAPI developers"
                ].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="prompt-chip"
                    onClick={(e) => {
                      setNlInput(prompt);
                      handleSearchSubmit(e, prompt);
                    }}
                  >
                    {prompt.includes("BFSI")
                      ? "BFSI + Neo4j (30d)"
                      : prompt.includes("React")
                      ? "React + Python"
                      : "Healthcare LangGraph"}
                  </button>
                ))}
              </div>
            </div>

            <div className="panel-header">
              <span className="panel-title">
                {session.role === "CONSULTANT"
                  ? "Your Role Fit & Projects"
                  : `Recommended Engineers (${rankedMatches.length})`}
              </span>
              {geminiKey && session.role !== "CONSULTANT" && (
                <button
                  className="btn btn-sm"
                  onClick={handleDraftMemo}
                  disabled={draftingMemo}
                >
                  {draftingMemo ? "Drafting…" : "Draft note"}
                </button>
              )}
            </div>

            <div className="scroll-body">
              <div className="context-note">
                {session.role === "CONSULTANT" ? (
                  <>
                    <strong>{activeSpec.label}</strong>
                    <div style={{ marginTop: 2 }}>
                      Showing your personal skill alignment and related projects (other engineers are hidden).
                    </div>
                  </>
                ) : mode === "nl" && nlResult ? (
                  <>
                    Matching on{" "}
                    <strong>
                      {[
                        nlResult.interpreted.skills.join(", "),
                        nlResult.interpreted.domain,
                        nlResult.interpreted.maxDays === 0
                          ? "Available now"
                          : nlResult.interpreted.maxDays
                          ? `<= ${nlResult.interpreted.maxDays}d`
                          : null
                      ]
                        .filter(Boolean)
                        .join(" · ") || "all visible profiles"}
                    </strong>
                    {session.role === "DM" && (
                      <div style={{ marginTop: 2 }}>
                        Scoped to engineers on your delivery projects.
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <strong>{activeSpec.label}</strong>
                    <div style={{ marginTop: 2 }}>
                      {session.role === "DM" ? "Scoped to your team · " : ""}
                      {includeAdjacent
                        ? `Related skills enabled${
                            hiddenUncovered > 0
                              ? ` — ${hiddenUncovered} extra fit${
                                  hiddenUncovered > 1 ? "s" : ""
                                } found.`
                              : "."
                          }`
                        : "Exact skill matching only."}
                    </div>
                  </>
                )}
              </div>

              {llmMemo && (
                <div className="context-note memo-note">
                  <strong>Staffing Note</strong>
                  <div style={{ whiteSpace: "pre-line", marginTop: 4 }}>{llmMemo}</div>
                </div>
              )}

              {rankedMatches.length === 0 ? (
                <div className="demand-card">
                  No matching profiles found in your current scope.
                </div>
              ) : (
                rankedMatches.slice(0, 10).map((res, idx) => {
                  const emp = res.employee;
                  const isFocused = effectiveFocusedId === emp.id;
                  const isSelf = session.linkedEmployeeId === emp.id;
                  const hrStatus = hrStatuses[emp.id];
                  const scoreCls =
                    res.totalScore >= 75
                      ? "score-high"
                      : res.totalScore >= 55
                      ? "score-mid"
                      : "score-low";
                  const availText =
                    res.daysUntilAvail <= 0
                      ? "Available now"
                      : `Free in ${res.daysUntilAvail}d`;

                  return (
                    <div
                      key={emp.id}
                      className={`candidate-card ${isFocused ? "focused" : ""}`}
                      onClick={() => {
                        if (mode === "ego") setMode("demand");
                        setFocusedEmployeeId(emp.id);
                        setInspectedNode(emp);
                      }}
                    >
                      <div className="candidate-head">
                        <div>
                          <div className="candidate-name">
                            {session.role === "CONSULTANT"
                              ? emp.label
                              : `${idx + 1}. ${emp.label}`}{" "}
                            {isSelf && <span className="you-pill">You</span>}
                          </div>
                          <div className="candidate-role">
                            {emp.role} · {emp.location} · {availText}
                          </div>
                        </div>
                        <span className={`score-badge ${scoreCls}`}>{res.totalScore}%</span>
                      </div>

                      <div className="score-progress-track">
                        <div
                          className="score-progress-fill"
                          style={{
                            width: `${res.totalScore}%`,
                            background:
                              res.totalScore >= 75
                                ? "#047857"
                                : res.totalScore >= 55
                                ? "#1d4ed8"
                                : "#64748b"
                          }}
                        />
                      </div>

                      <div className="chip-row">
                        {res.exactMatches.map((m) => (
                          <span key={m.skillId} className="chip chip-skill">
                            {m.label}
                          </span>
                        ))}
                        {res.adjacentMatches.map((a) => (
                          <span key={a.requiredSkillId} className="chip chip-adjacent">
                            {a.requiredLabel} via {a.employeeSkillLabel}
                          </span>
                        ))}
                        {res.missingSkills.map((m) => (
                          <span key={m.skillId} className="chip chip-missing">
                            Missing {m.label}
                          </span>
                        ))}
                      </div>

                      <div className="fit-summary">{buildPlainEnglishFit(res)}</div>

                      <div
                        className="card-actions"
                        onClick={(ev) => ev.stopPropagation()}
                      >
                        <div style={{ display: "flex", gap: 4 }}>
                          <button
                            className="btn btn-sm btn-quiet"
                            onClick={() => {
                              setMode("ego");
                              setEgoCenterId(emp.id);
                              setInspectedNode(emp);
                            }}
                          >
                            Connections
                          </button>
                          {session.role !== "CONSULTANT" && (
                            <button
                              className="btn btn-sm btn-quiet"
                              onClick={() => handleOpenChatWithPerson(emp)}
                            >
                              Message
                            </button>
                          )}
                        </div>

                        {session.role === "HR" ? (
                          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            {hrStatus && (
                              <select
                                className="hr-status-select"
                                value={hrStatus}
                                onChange={(e) =>
                                  handleCycleStatus(emp, e.target.value as AssignmentStatus)
                                }
                              >
                                <option value="Shortlisted">Shortlisted</option>
                                <option value="Interviewing">Interviewing</option>
                                <option value="Assigned">Assigned</option>
                              </select>
                            )}
                            <button
                              className={`btn btn-sm ${hrStatus ? "btn-primary" : ""}`}
                              onClick={() => handleCycleStatus(emp)}
                            >
                              {hrStatus ? "Remove" : "Shortlist"}
                            </button>
                          </div>
                        ) : session.role === "DM" ? (
                          <button
                            className={`btn btn-sm ${hrStatus ? "btn-primary" : ""}`}
                            onClick={() => handleCycleStatus(emp)}
                          >
                            {hrStatus ? "Requested ✓" : "Request HR"}
                          </button>
                        ) : isSelf ? (
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => {
                              handleSendMessage(
                                "thr_ananya",
                                `Hi, I am interested in "${activeSpec.label}" (${res.totalScore}% skill fit). Happy to discuss!`,
                                activeSpec.label
                              );
                              setActiveThreadId("thr_ananya");
                              setActiveTab("messages");
                            }}
                          >
                            Express interest
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })
              )}

              {/* For Consultant: also show related Projects & Skills right below */}
              {session.role === "CONSULTANT" && domainProjectsForConsultant.length > 0 && (
                <div className="surface-box" style={{ padding: 12, marginTop: 4 }}>
                  <div className="panel-title">Projects in This Domain</div>
                  {domainProjectsForConsultant.map((proj) => (
                    <div key={proj.id} style={{ fontSize: 12, paddingTop: 4, borderTop: "1px solid var(--border-light)" }}>
                      <strong>{proj.label}</strong>
                      <div style={{ color: "var(--text-muted)", fontSize: 11.5 }}>
                        {proj.client} · {proj.status}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </main>
      )}

      {activeTab === "talent" && canSeePeopleTab && (
        <PeopleView
          engine={engine}
          employees={scope.visibleEmployees}
          allowedProjectIds={scope.allowedProjectIds}
          role={session.role}
          version={dataVersion}
          onInspectPerson={(emp) => {
            setActiveTab("matchmaker");
            setMode("ego");
            setEgoCenterId(emp.id);
            setInspectedNode(emp);
          }}
        />
      )}

      {activeTab === "ingest" && canManageRoles && (
        <AddProfileView
          engine={engine}
          session={session}
          onAddDemand={(created) => {
            setDataVersion((v) => v + 1);
            setMode("demand");
            setActiveDemandId(created.id);
            setFocusedEmployeeId(null);
            setActiveTab("matchmaker");
            pushNotification({
              targetRoles: ["HR", "DM", "CONSULTANT"],
              title: "New open role added",
              body: `${session.name} created "${created.label}" for ${created.client}.`,
              category: "match",
              actionTab: "matchmaker",
              relatedDemandId: created.id
            });
            showToastMessage(`Created role "${created.label}"`);
          }}
          onAddEmployee={(created) => {
            setDataVersion((v) => v + 1);
            setMode("ego");
            setEgoCenterId(created.id);
            setInspectedNode(created);
            setActiveTab("matchmaker");
            pushNotification({
              targetRoles: ["HR", "DM"],
              title: "New profile onboarded",
              body: `${created.label} (${created.role}) was added to the talent graph.`,
              category: "system",
              actionTab: "talent"
            });
            showToastMessage(`Added ${created.label} to graph`);
          }}
        />
      )}

      {activeTab === "insights" && (
        <SkillGapsView
          engine={engine}
          scope={scope}
          session={session}
          version={dataVersion}
        />
      )}

      {activeTab === "messages" && (
        <MessagesView
          session={session}
          threads={visibleThreads}
          activeThreadId={
            visibleThreads.some((t) => t.id === activeThreadId)
              ? activeThreadId
              : visibleThreads[0]?.id || ""
          }
          demands={visibleDemands}
          employees={scope.visibleEmployees}
          onSelectThread={(id) => {
            setActiveThreadId(id);
            setThreads((prev) =>
              prev.map((t) => (t.id === id ? { ...t, unreadCount: 0 } : t))
            );
          }}
          onSendMessage={handleSendMessage}
          onCreateThread={handleCreateThread}
          onOpenDemand={(demandId) => {
            if (scope.allowedDemandIds.has(demandId)) {
              setMode("demand");
              setActiveDemandId(demandId);
              setActiveTab("matchmaker");
            }
          }}
        />
      )}

      {/* Shortlist Modal */}
      {showShortlistModal && session.role !== "CONSULTANT" && (
        <div className="modal-backdrop open" onClick={() => setShowShortlistModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header">
              <span className="panel-title">
                Staffing Shortlist ({shortlistedIds.length}) — {activeSpec.label}
              </span>
              <button className="btn btn-sm" onClick={() => setShowShortlistModal(false)}>
                Close
              </button>
            </div>
            <div className="modal-body">
              {shortlistedIds.length === 0 ? (
                <div style={{ color: "var(--text-muted)" }}>
                  No candidates shortlisted yet.
                </div>
              ) : (
                rankedMatches
                  .filter((r) => Boolean(hrStatuses[r.employee.id]))
                  .map((r) => (
                    <div key={r.employee.id} className="candidate-card">
                      <div className="candidate-head">
                        <div>
                          <div className="candidate-name">{r.employee.label}</div>
                          <div className="candidate-role">
                            {r.employee.role} · {r.employee.location} · {r.availBadge}
                          </div>
                        </div>
                        <span className="score-badge score-high">{r.totalScore}%</span>
                      </div>
                      <p className="fit-summary">{r.employee.bio}</p>
                      <div className="card-actions">
                        <span className="hr-stage-pill">
                          Stage: <strong>{hrStatuses[r.employee.id]}</strong>
                        </span>
                        {session.role === "HR" && (
                          <select
                            className="hr-status-select"
                            value={hrStatuses[r.employee.id]}
                            onChange={(e) =>
                              handleCycleStatus(r.employee, e.target.value as AssignmentStatus)
                            }
                          >
                            <option value="Shortlisted">Shortlisted</option>
                            <option value="Interviewing">Interviewing</option>
                            <option value="Assigned">Assigned</option>
                          </select>
                        )}
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Profile & Alert Settings Modal */}
      {showProfileModal && (
        <ProfileSettingsModal
          session={session}
          geminiKey={geminiKey}
          onSaveProfile={handleSaveProfile}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {/* Interactive Guided Tour */}
      {showTour && (
        <GuidedTour
          role={session.role}
          stepIndex={tourStep}
          onNext={() => {
            const steps = getTourStepsForRole(session.role);
            const nextIdx = Math.min(steps.length - 1, tourStep + 1);
            setTourStep(nextIdx);
            setActiveTab(steps[nextIdx].targetTab);
          }}
          onPrev={() => {
            const steps = getTourStepsForRole(session.role);
            const prevIdx = Math.max(0, tourStep - 1);
            setTourStep(prevIdx);
            setActiveTab(steps[prevIdx].targetTab);
          }}
          onSwitchTab={(tab) => setActiveTab(tab)}
          onClose={() => setShowTour(false)}
        />
      )}
    </div>
  );
};

export default App;
