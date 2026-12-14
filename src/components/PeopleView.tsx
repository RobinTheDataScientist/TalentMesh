import React, { useMemo, useState } from "react";
import { KnowledgeGraphEngine } from "../engine/graphEngine";
import { EmployeeNode, UserRole } from "../types";

interface PeopleViewProps {
  engine: KnowledgeGraphEngine;
  employees: EmployeeNode[];
  allowedProjectIds: Set<string>;
  role: UserRole;
  version: number;
  onInspectPerson: (emp: EmployeeNode) => void;
}

export const PeopleView: React.FC<PeopleViewProps> = ({
  engine,
  employees,
  allowedProjectIds,
  role,
  version,
  onInspectPerson
}) => {
  const [search, setSearch] = useState("");
  const [domainFilter, setDomainFilter] = useState("All");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((emp) => {
      const { domIds, projDetails } = engine.getEmployeeDomains(emp);
      if (domainFilter !== "All" && !domIds.has(domainFilter)) return false;

      const skillLabels = emp.skills.map((s) => engine.nodes.get(s.id)?.label || s.id);
      const visibleProjNames = projDetails
        .filter((p) => allowedProjectIds.has(p.projectId))
        .map((p) => `${p.projectLabel} ${p.domainLabel}`)
        .join(" ");
      const haystack = `${emp.label} ${emp.role} ${emp.location} ${skillLabels.join(" ")} ${visibleProjNames}`.toLowerCase();
      return !q || haystack.includes(q);
    });
  }, [engine, employees, allowedProjectIds, version, search, domainFilter]);

  return (
    <div className="page-scroll">
      <div className="page-inner">
        <div className="page-header-row">
          <div>
            <h2>{role === "DM" ? "My Delivery Engineers" : "People Directory"}</h2>
            <p className="page-subtitle">
              {role === "DM"
                ? "Showing engineers assigned to your delivery projects."
                : "Browse all engineers across projects, utilization, and skill connections."}
            </p>
          </div>
          <div className="page-controls">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by name, skill, or city…"
              style={{ width: 250 }}
            />
            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
            >
              <option value="All">All industries</option>
              {engine.domains.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="cards-grid">
          {filtered.map((emp) => {
            const { domIds, projDetails } = engine.getEmployeeDomains(emp);
            const skillLabels = emp.skills.map((s) => engine.nodes.get(s.id)?.label || s.id);
            const scopedProjs = projDetails.filter((p) => allowedProjectIds.has(p.projectId));

            return (
              <div key={emp.id} className="surface-box person-card">
                <div className="person-card-top">
                  <div className="avatar-badge">
                    {emp.label
                      .split(" ")
                      .map((p) => p[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="person-name">{emp.label}</div>
                    <div className="person-meta">
                      {emp.role} · {emp.location}
                    </div>
                  </div>
                  <span className={`chip ${emp.utilization === 0 ? "chip-skill" : ""}`}>
                    {emp.utilization === 0 ? "Available now" : `Free ${emp.availabilityDate}`}
                  </span>
                </div>

                <p className="person-bio">{emp.bio}</p>

                {scopedProjs.length > 0 && (
                  <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                    <strong>Projects:</strong>{" "}
                    {scopedProjs.map((p) => p.projectLabel).join(", ")}
                  </div>
                )}

                <div className="chip-row">
                  {skillLabels.map((lbl) => (
                    <span key={lbl} className="chip">
                      {lbl}
                    </span>
                  ))}
                  {Array.from(domIds).map((dId) => (
                    <span key={dId} className="chip chip-domain">
                      {engine.nodes.get(dId)?.label || dId}
                    </span>
                  ))}
                </div>

                <div className="person-card-footer">
                  <span className="util-pill">Utilization: {emp.utilization}%</span>
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => onInspectPerson(emp)}
                  >
                    View graph
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
