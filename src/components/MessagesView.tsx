import React, { useMemo, useState } from "react";
import { DemandNode, EmployeeNode, MessageThread, UserSession } from "../types";

interface MessagesViewProps {
  session: UserSession;
  threads: MessageThread[];
  activeThreadId: string;
  demands: DemandNode[];
  employees: EmployeeNode[];
  onSelectThread: (threadId: string) => void;
  onSendMessage: (threadId: string, text: string, attachedRoleLabel?: string) => void;
  onCreateThread: (participantName: string, participantTitle: string, linkedDemandId?: string) => void;
  onOpenDemand: (demandId: string) => void;
}

export const MessagesView: React.FC<MessagesViewProps> = ({
  session,
  threads,
  activeThreadId,
  demands,
  employees,
  onSelectThread,
  onSendMessage,
  onCreateThread,
  onOpenDemand
}) => {
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [attachDemandId, setAttachDemandId] = useState("");
  const [showNewComposer, setShowNewComposer] = useState(false);
  const [newRecipientId, setNewRecipientId] = useState(employees[0]?.id || "");
  const [newLinkedDemandId, setNewLinkedDemandId] = useState(demands[0]?.id || "");

  const filteredThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return threads.filter(
      (t) =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.participantName.toLowerCase().includes(q)
    );
  }, [threads, search]);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) || filteredThreads[0] || threads[0];

  const linkedDemand = activeThread?.linkedDemandId
    ? demands.find((d) => d.id === activeThread.linkedDemandId)
    : undefined;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !activeThread) return;
    const attached = attachDemandId
      ? demands.find((d) => d.id === attachDemandId)?.label
      : undefined;
    onSendMessage(activeThread.id, draft.trim(), attached);
    setDraft("");
    setAttachDemandId("");
  };

  const handleStartNewThread = () => {
    const emp = employees.find((e) => e.id === newRecipientId);
    if (!emp) return;
    onCreateThread(emp.label, `${emp.role} · ${emp.location}`, newLinkedDemandId || undefined);
    setShowNewComposer(false);
  };

  return (
    <div className="messages-layout">
      {/* Left Thread Sidebar */}
      <aside className="messages-sidebar">
        <div className="panel-header">
          <span className="panel-title">Messages</span>
          {session.role !== "CONSULTANT" && (
            <button
              className="btn btn-sm btn-primary"
              onClick={() => setShowNewComposer((s) => !s)}
            >
              + New chat
            </button>
          )}
        </div>

        {showNewComposer && session.role !== "CONSULTANT" && (
          <div className="new-thread-box">
            <select
              value={newRecipientId}
              onChange={(e) => setNewRecipientId(e.target.value)}
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.label} ({emp.role})
                </option>
              ))}
            </select>
            <select
              value={newLinkedDemandId}
              onChange={(e) => setNewLinkedDemandId(e.target.value)}
            >
              <option value="">No linked role</option>
              {demands.map((d) => (
                <option key={d.id} value={d.id}>
                  Role: {d.label}
                </option>
              ))}
            </select>
            <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
              <button
                className="btn btn-sm"
                onClick={() => setShowNewComposer(false)}
              >
                Cancel
              </button>
              <button className="btn btn-sm btn-primary" onClick={handleStartNewThread}>
                Start
              </button>
            </div>
          </div>
        )}

        <div style={{ padding: "10px 12px", borderBottom: "1px solid var(--border-light)" }}>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search people or threads…"
            style={{ width: "100%" }}
          />
        </div>

        <div className="scroll-body">
          {filteredThreads.map((t) => {
            const lastMsg = t.messages[t.messages.length - 1];
            const isActive = activeThread?.id === t.id;
            return (
              <div
                key={t.id}
                className={`thread-item ${isActive ? "active" : ""}`}
                onClick={() => onSelectThread(t.id)}
              >
                <div className="thread-item-top">
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span
                      className={`presence-dot ${t.online ? "online" : "offline"}`}
                    />
                    <strong className="thread-name">{t.participantName}</strong>
                    <span className={`role-badge role-badge-${t.participantRole.toLowerCase()}`}>
                      {t.participantRole}
                    </span>
                  </div>
                  {t.unreadCount > 0 && (
                    <span className="badge-count">{t.unreadCount}</span>
                  )}
                </div>
                <div className="thread-subtitle">{t.title}</div>
                {lastMsg && (
                  <div className="thread-preview">
                    {lastMsg.senderName.split(" ")[0]}: {lastMsg.text}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </aside>

      {/* Right Active Conversation */}
      <section className="messages-main">
        {activeThread ? (
          <>
            <div className="messages-header">
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <h3 style={{ margin: 0, fontSize: 15 }}>{activeThread.participantName}</h3>
                  <span
                    className={`role-badge role-badge-${activeThread.participantRole.toLowerCase()}`}
                  >
                    {activeThread.participantRole}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  {activeThread.participantTitle}
                </div>
              </div>

              {linkedDemand && (
                <button
                  className="btn btn-sm"
                  onClick={() => onOpenDemand(linkedDemand.id)}
                >
                  Open role: {linkedDemand.label}
                </button>
              )}
            </div>

            <div className="messages-history">
              {activeThread.messages.map((msg) => {
                const isMine = msg.senderId === session.id || msg.senderRole === session.role;
                return (
                  <div
                    key={msg.id}
                    className={`chat-bubble-wrap ${isMine ? "mine" : "theirs"}`}
                  >
                    <div className="chat-meta">
                      <strong>{msg.senderName}</strong> · {msg.timestamp}
                    </div>
                    <div className={`chat-bubble ${isMine ? "mine" : "theirs"}`}>
                      {msg.attachedRoleLabel && (
                        <div className="chat-role-attachment">
                          Referenced role: <strong>{msg.attachedRoleLabel}</strong>
                        </div>
                      )}
                      <div>{msg.text}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <form className="messages-composer" onSubmit={handleSubmit}>
              <div className="composer-tools">
                <select
                  value={attachDemandId}
                  onChange={(e) => setAttachDemandId(e.target.value)}
                  style={{ maxWidth: 260 }}
                >
                  <option value="">Attach an open role (optional)</option>
                  {demands.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label} ({d.client})
                    </option>
                  ))}
                </select>
              </div>
              <div className="composer-row">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${activeThread.participantName} as ${session.name} (${session.role})…`}
                  style={{ flex: 1 }}
                />
                <button type="submit" className="btn btn-primary">
                  Send
                </button>
              </div>
            </form>
          </>
        ) : (
          <div style={{ padding: 32, color: "var(--text-muted)" }}>
            Select a conversation to start messaging.
          </div>
        )}
      </section>
    </div>
  );
};
