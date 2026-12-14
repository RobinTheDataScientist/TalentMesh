import React from "react";
import { KnowledgeGraphEngine, RoleAccessScope } from "../engine/graphEngine";
import { UserSession } from "../types";

interface SkillGapsViewProps {
  engine: KnowledgeGraphEngine;
  scope: RoleAccessScope;
  session: UserSession;
  version: number;
}

export const SkillGapsView: React.FC<SkillGapsViewProps> = ({
  engine,
  scope,
  session
}) => {
  const ins = engine.getInsights(scope);

  // Consultant view: Projects & Skills only — zero visibility into other engineers
  if (session.role === "CONSULTANT") {
    const selfEmp = scope.visibleEmployees[0];
    const selfSkillIds = new Set((selfEmp?.skills || []).map((s) => s.id));

    return (
      <div className="page-scroll">
        <div className="page-inner">
          <div>
            <h2>Projects &amp; Skill Demand</h2>
            <p className="page-subtitle">
              Overview of active projects, required skills, and how your skills align.
            </p>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-label">Company Projects</div>
              <div className="kpi-value">{scope.visibleProjects.length}</div>
              <div className="kpi-sub">Across {engine.domains.length} industries</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Open Roles</div>
              <div className="kpi-value">{scope.visibleDemands.length}</div>
              <div className="kpi-sub">Active project needs</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Your Skills</div>
              <div className="kpi-value">{selfSkillIds.size}</div>
              <div className="kpi-sub">Verified in your profile</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Skill Catalog</div>
              <div className="kpi-value">{engine.skills.length}</div>
              <div className="kpi-sub">Connected capabilities</div>
            </div>
          </div>

          <div className="two-col">
            <div className="surface-box">
              <h3>In-Demand Skills vs Your Profile</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {ins.gapRows.map((r) => {
                  const hasDirect = selfSkillIds.has(r.skillId);
                  let viaLabel: string | null = null;
                  if (!hasDirect && selfEmp) {
                    for (const s of selfEmp.skills) {
                      const b = engine.findSkillBridge(s.id, r.skillId, 1);
                      if (b && b.weight >= 0.7) {
                        viaLabel = engine.nodes.get(s.id)?.label || s.id;
                        break;
                      }
                    }
                  }
                  return (
                    <div key={r.skillId} className="gap-bar-meta" style={{ padding: "8px 0", borderBottom: "1px solid var(--border-light)" }}>
                      <div>
                        <strong>{r.label}</strong>
                        <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                          Requested in {r.demandCount} open role{r.demandCount > 1 ? "s" : ""}
                        </div>
                      </div>
                      {hasDirect ? (
                        <span className="chip chip-skill">Direct match</span>
                      ) : viaLabel ? (
                        <span className="chip chip-adjacent">Related via {viaLabel}</span>
                      ) : (
                        <span className="chip">Growth skill</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="surface-box">
              <h3>Active &amp; Recent Projects</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                {scope.visibleProjects.map((proj) => {
                  const dom = engine.nodes.get(proj.domain);
                  return (
                    <div key={proj.id} className="demand-card" style={{ cursor: "default" }}>
                      <div className="demand-top">
                        <div className="demand-title">{proj.label}</div>
                        <span className="chip chip-domain">{dom?.label || proj.domain}</span>
                      </div>
                      <div className="demand-meta" style={{ marginBottom: 0 }}>
                        {proj.client} · {proj.status}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const maxScale = Math.max(
    6,
    ...ins.gapRows.map((r) => r.directSupply + r.adjacentSupply)
  );

  return (
    <div className="page-scroll">
      <div className="page-inner">
        <div>
          <h2>
            {session.role === "DM"
              ? "My Team Bench & Skill Coverage"
              : "Bench & Skill Coverage"}
          </h2>
          <p className="page-subtitle">
            {session.role === "DM"
              ? "Scoped to your delivery projects and assigned engineers."
              : "Comparing direct skill matches against adjacent capabilities across all open roles."}
          </p>
        </div>

        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Available Now</div>
            <div className="kpi-value">{ins.benchNow}</div>
            <div className="kpi-sub">Engineers on bench today</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Rolling Off Within 30 Days</div>
            <div className="kpi-value">{ins.rolling30}</div>
            <div className="kpi-sub">Upcoming availability</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Related-Skill Discovery Lift</div>
            <div className="kpi-value" style={{ color: "#0f766e" }}>
              +{ins.graphLiftPct}%
            </div>
            <div className="kpi-sub">
              {ins.graphQualifiedTotal} matches vs {ins.keywordQualifiedTotal} exact-only
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Visible Scope</div>
            <div className="kpi-value">
              {scope.visibleEmployees.length} / {scope.visibleProjects.length}
            </div>
            <div className="kpi-sub">Engineers &amp; projects</div>
          </div>
        </div>

        <div className="surface-box">
          <h3>In-Demand Skills: Direct vs Related Supply</h3>
          <div className="legend-inline">
            <span className="legend-item">
              <span className="legend-dot" style={{ background: "#047857" }} /> Direct skill
            </span>
            <span className="legend-item">
              <span className="legend-dot" style={{ background: "#14b8a6" }} /> Related skill (1 hop)
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
            {ins.gapRows.map((r) => {
              const directPct = Math.round((r.directSupply / maxScale) * 100);
              const adjPct = Math.round((r.adjacentSupply / maxScale) * 100);
              return (
                <div key={r.skillId} className="gap-bar-row">
                  <div className="gap-bar-meta">
                    <strong>{r.label}</strong>
                    <span>
                      Requested in {r.demandCount} roles · {r.directSupply} direct +{" "}
                      {r.adjacentSupply} related
                    </span>
                  </div>
                  <div className="gap-bar-track">
                    <div className="gap-bar-direct" style={{ width: `${directPct}%` }} />
                    <div className="gap-bar-adj" style={{ width: `${adjPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
