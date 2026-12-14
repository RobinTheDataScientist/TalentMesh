import React, { useMemo, useState } from "react";
import { KnowledgeGraphEngine } from "../engine/graphEngine";
import { extractEntitiesFromText } from "../engine/nlParser";
import { DemandNode, EmployeeNode, UserSession } from "../types";

interface AddProfileViewProps {
  engine: KnowledgeGraphEngine;
  session: UserSession;
  onAddDemand: (demand: DemandNode) => void;
  onAddEmployee: (emp: EmployeeNode) => void;
}

export const AddProfileView: React.FC<AddProfileViewProps> = ({
  engine,
  session,
  onAddDemand,
  onAddEmployee
}) => {
  const [jdTitle, setJdTitle] = useState("");
  const [jdClient, setJdClient] = useState("");
  const [jdText, setJdText] = useState("");

  const [cvName, setCvName] = useState("");
  const [cvRole, setCvRole] = useState("");
  const [cvLocation, setCvLocation] = useState("Bengaluru");
  const [cvAvail, setCvAvail] = useState("2026-12-14");
  const [cvText, setCvText] = useState("");

  const jdExtracted = useMemo(
    () => extractEntitiesFromText(jdText, engine),
    [jdText, engine]
  );
  const cvExtracted = useMemo(
    () => extractEntitiesFromText(cvText, engine),
    [cvText, engine]
  );

  const handleLoadSampleJd = () => {
    setJdTitle("Manufacturing Supply-Chain Graph Lead");
    setJdClient("Apex Robotics");
    setJdText(
      "Seeking a Lead Architect with Knowledge Graphs, Neo4j, Python, FastAPI, and AWS Bedrock experience for a Smart Factory IoT digital twin in Manufacturing."
    );
  };

  const handleLoadSampleCv = () => {
    setCvName("Neha Kapoor");
    setCvRole("Lead Knowledge Graph Engineer");
    setCvLocation("Bengaluru");
    setCvAvail("2026-12-14");
    setCvText(
      "8 years building Neo4j, Cypher, GraphRAG, LangGraph, and Python FastAPI systems on AWS Bedrock for BFSI clients. Neo4j Certified Professional and AWS Solutions Architect."
    );
  };

  const handleCreateDemand = () => {
    if (jdExtracted.requiredSkills.length === 0) {
      alert("Please include at least one skill (such as Python, Neo4j, React, AWS, or LangGraph).");
      return;
    }
    const created = engine.addDemand({
      label: jdTitle.trim() || "New Open Role",
      client: jdClient.trim() || "Client Team",
      domain: jdExtracted.domain,
      minGrade: jdExtracted.minGrade || "Senior",
      description: jdText.trim(),
      requiredSkills: jdExtracted.requiredSkills,
      priority: "High",
      ownerDmId: session.role === "DM" ? session.id : "usr_dm_rohan"
    });
    onAddDemand(created);
  };

  const handleCreateEmployee = () => {
    if (!cvName.trim() || !cvText.trim()) {
      alert("Please enter a consultant name and short bio.");
      return;
    }
    const domainProj = engine.projects.find((p) => p.domain === cvExtracted.domain);
    const created = engine.addEmployee({
      label: cvName.trim(),
      role: cvRole.trim() || "Senior Engineer",
      grade: cvExtracted.minGrade || "Senior",
      location: cvLocation,
      availabilityDate: cvAvail,
      utilization: cvAvail === engine.today ? 0 : 75,
      bio: cvText.trim(),
      skills: cvExtracted.requiredSkills.map((sId) => ({ id: sId, level: 4, years: 3 })),
      projects: domainProj ? [{ id: domainProj.id, role: "Consultant" }] : [],
      certs: cvExtracted.certs
    });
    onAddEmployee(created);
  };

  const jdDomainLabel = jdExtracted.domain
    ? engine.nodes.get(jdExtracted.domain)?.label
    : "Any industry";

  const cvCertLabels = cvExtracted.certs.map((c) => engine.nodes.get(c)?.label || c);

  return (
    <div className="page-scroll">
      <div className="page-inner">
        <div>
          <h2>Add a Role or Consultant Profile</h2>
          <p className="page-subtitle">
            Paste a job description or short bio to map skills, certifications, and industries directly into the graph.
          </p>
        </div>

        <div className="two-col">
          <div className="surface-box">
            <div className="card-header-line">
              <h3>New Open Role</h3>
              <button className="btn btn-sm" onClick={handleLoadSampleJd}>
                Use sample
              </button>
            </div>
            <input
              type="text"
              value={jdTitle}
              onChange={(e) => setJdTitle(e.target.value)}
              placeholder="Role title (e.g. Retail GraphRAG Lead)"
            />
            <input
              type="text"
              value={jdClient}
              onChange={(e) => setJdClient(e.target.value)}
              placeholder="Client name"
            />
            <textarea
              rows={6}
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste role requirements mentioning skills, industry, and seniority…"
            />
            <div className="context-note">
              <strong>Detected:</strong>{" "}
              {jdExtracted.summaryLabels.join(", ") || "No skills matched yet"} ·{" "}
              {jdDomainLabel} · {jdExtracted.minGrade || "Senior"}
            </div>
            <button className="btn btn-primary" onClick={handleCreateDemand}>
              Create role &amp; find matches
            </button>
          </div>

          {session.role === "HR" && (
            <div className="surface-box">
              <div className="card-header-line">
                <h3>New Consultant Profile</h3>
                <button className="btn btn-sm" onClick={handleLoadSampleCv}>
                  Use sample
                </button>
              </div>
              <div className="two-field-row">
                <input
                  type="text"
                  value={cvName}
                  onChange={(e) => setCvName(e.target.value)}
                  placeholder="Full name"
                />
                <input
                  type="text"
                  value={cvRole}
                  onChange={(e) => setCvRole(e.target.value)}
                  placeholder="Current title"
                />
              </div>
              <div className="two-field-row">
                <select
                  value={cvLocation}
                  onChange={(e) => setCvLocation(e.target.value)}
                >
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Pune">Pune</option>
                  <option value="London">London</option>
                  <option value="New York">New York</option>
                  <option value="Toronto">Toronto</option>
                </select>
                <select value={cvAvail} onChange={(e) => setCvAvail(e.target.value)}>
                  <option value="2026-12-14">Available now</option>
                  <option value="2026-12-24">Rolling off in 10 days</option>
                  <option value="2027-01-05">Rolling off in 22 days</option>
                </select>
              </div>
              <textarea
                rows={5}
                value={cvText}
                onChange={(e) => setCvText(e.target.value)}
                placeholder="Paste bio or resume summary mentioning skills, certifications, and industries…"
              />
              <div className="context-note">
                <strong>Detected:</strong>{" "}
                {cvExtracted.summaryLabels.join(", ") || "No skills matched yet"}
                {cvCertLabels.length > 0 ? ` · Certs: ${cvCertLabels.join(", ")}` : ""}
              </div>
              <button className="btn btn-primary" onClick={handleCreateEmployee}>
                Add person to graph
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
