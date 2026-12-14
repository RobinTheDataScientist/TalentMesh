import React from "react";
import { UserRole } from "../types";

export interface TourStep {
  title: string;
  description: string;
  targetTab: "matchmaker" | "talent" | "ingest" | "insights" | "messages";
  badge: string;
}

interface GuidedTourProps {
  role: UserRole;
  stepIndex: number;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
  onSwitchTab: (tab: TourStep["targetTab"]) => void;
}

export function getTourStepsForRole(role: UserRole): TourStep[] {
  const steps: TourStep[] = [
    {
      title: "1. Search & Select Open Roles",
      badge: "Left Sidebar",
      targetTab: "matchmaker",
      description:
        role === "DM"
          ? "Filter your delivery roles by title, client, or skill. Only roles belonging to your projects appear here."
          : "Use the role search box to filter open client roles by title, client, industry, or required skill."
    },
    {
      title: "2. Static Column Skill Graph",
      badge: "Center Canvas",
      targetTab: "matchmaker",
      description:
        role === "CONSULTANT"
          ? "Explore how open roles connect through required and related skills to your profile and active projects."
          : "Nodes sit in 4 fixed columns (Open Roles, Skills, Matched Engineers, Projects & Industries) at 110% default zoom. Hover or click any card to trace connections."
    },
    {
      title: "3. Related-Skill Graph Matching",
      badge: "Right Panel",
      targetTab: "matchmaker",
      description:
        role === "CONSULTANT"
          ? "See your personal fit score for the selected role, including skills covered via related capabilities, and express interest directly."
          : "Search using natural language or toggle 'Include related skills' to uncover transferable talent (for example, Neo4j covering Knowledge Graphs)."
    }
  ];

  if (role !== "CONSULTANT") {
    steps.push({
      title: role === "DM" ? "4. My Delivery Engineers" : "4. People Directory",
      badge: "People Tab",
      targetTab: "talent",
      description:
        role === "DM"
          ? "Review engineers assigned to your delivery projects, check utilization, and open anyone's connection graph."
          : "Browse all engineers, filter by industry or city, and jump directly into any engineer's skill graph."
    });

    steps.push({
      title: role === "DM" ? "5. Add a New Role" : "5. Add Role or Consultant Profile",
      badge: "Intake Tab",
      targetTab: "ingest",
      description:
        "Paste an unstructured job description or bio to automatically extract skills, industries, and certifications into the live graph."
    });
  }

  steps.push({
    title: role === "CONSULTANT" ? "4. Projects & Skill Alignment" : "6. Skill Gaps & Coverage",
    badge: "Insights Tab",
    targetTab: "insights",
    description:
      role === "CONSULTANT"
        ? "Track active projects and see which in-demand skills match your profile directly or via related skills."
        : "Compare direct skill supply against 1-hop related capabilities and upcoming bench availability."
  });

  steps.push({
    title: "Messages, Alerts & Profile Settings",
    badge: "Collaboration",
    targetTab: "messages",
    description:
      "Coordinate in real time through Messages, check role-specific Alerts in the top bar, or click your name pill to update Profile Settings."
  });

  return steps;
}

export const GuidedTour: React.FC<GuidedTourProps> = ({
  role,
  stepIndex,
  onNext,
  onPrev,
  onClose,
  onSwitchTab
}) => {
  const steps = getTourStepsForRole(role);
  const current = steps[stepIndex] || steps[0];
  const isLast = stepIndex >= steps.length - 1;
  const pct = Math.round(((stepIndex + 1) / steps.length) * 100);

  return (
    <div className="tour-overlay" role="dialog" aria-label="Guided Tour">
      <div className="tour-card">
        <div className="tour-header">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span className="tour-step-pill">
              Step {stepIndex + 1} of {steps.length}
            </span>
            <span className="tour-area-pill">{current.badge}</span>
          </div>
          <button className="btn btn-sm btn-quiet" onClick={onClose}>
            Skip
          </button>
        </div>

        <div className="tour-progress-track">
          <div className="tour-progress-fill" style={{ width: `${pct}%` }} />
        </div>

        <h3 className="tour-title">{current.title}</h3>
        <p className="tour-desc">{current.description}</p>

        <div className="tour-footer">
          <button
            className="btn btn-sm"
            onClick={() => onSwitchTab(current.targetTab)}
          >
            Jump to view
          </button>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              className="btn btn-sm"
              onClick={onPrev}
              disabled={stepIndex === 0}
            >
              Back
            </button>
            <button
              className="btn btn-sm btn-primary"
              onClick={isLast ? onClose : onNext}
            >
              {isLast ? "Finish" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
