# TalentMesh — Workforce Graph & Role Alignment POC

**TalentMesh** is a 100% frontend-only **Knowledge Graph & GraphRAG** staffing proof-of-concept built with **React 18**, **TypeScript**, and **Vite**. It matches open client roles to internal talent using an in-memory property graph, 1–2 hop related-skill traversal, role-based access control, an interactive column skill graph, notifications, and an internal messaging platform.

---

## Key Features

- **In-Memory Knowledge Graph Engine (`src/engine/graphEngine.ts`):**
  - Models `Demand`, `Employee`, `Skill`, `Project`, `Domain`, and `Certification` nodes with typed relationships (`HAS_SKILL`, `SUBSKILL_OF`, `RELATED_TO`, `WORKED_ON`, `IN_DOMAIN`, `REQUIRES_SKILL`, `FOR_DOMAIN`).
  - Performs 1–2 hop BFS traversal (`findSkillBridge`) to uncover transferable skills (e.g., `Neo4j` → `Knowledge Graphs`, `AWS Bedrock` → `GenAI`).
  - Scores candidates (0–100) across exact skills, related-skill hops, industry domain history, availability window, and seniority.
- **Static 4-Column Skill Graph (`src/components/ColumnGraph.tsx`):**
  - Displays nodes in four fixed columns (**Open Roles** → **Skills** → **Matched Engineers / My Profile** → **Projects & Industries**) at **110%** default zoom (with **80%** browser-level default zoom in `src/styles.css`).
  - Interactive hover/click path highlighting and a floating node inspector.
- **Role-Based Login & Visibility (`src/components/LoginView.tsx`):**
  - **HR Partner (`HR`):** Full visibility across all 11 projects, 5 open roles, and 20 engineers; manages `Shortlisted` / `Interviewing` / `Assigned` stages.
  - **Delivery Manager (`DM`):** Scoped to his 3 BFSI projects, his open roles, and only engineers assigned to those projects.
  - **Consultant (`CONSULTANT`):** Sees projects, open roles, and skills only—other engineers are hidden across all views, graphs, and messaging.
- **Role Search & Natural-Language Querying (`src/engine/nlParser.ts`):**
  - Filter open roles by title, client, industry, or required skill, and search candidates using natural-language queries (e.g., *"BFSI GenAI architects with Neo4j or AWS in 30 days"*).
- **Live JD & Bio Ingestion (`src/components/AddProfileView.tsx`):**
  - Paste unstructured job descriptions or consultant bios to extract skills, industries, and certifications into the live graph.
- **Collaboration & Onboarding:**
  - **Messaging Platform (`src/components/MessagesView.tsx`):** Role-scoped chat threads with presence indicators, role-card attachments, and `+ New chat` (for HR/DM).
  - **Notifications (`src/components/NotificationsPopover.tsx`):** Role-filtered alerts with unread badges and click-to-navigate actions.
  - **Profile Settings (`src/components/ProfileSettingsModal.tsx`):** Edit profile details, availability, notification preferences, and an optional browser-only Gemini API key.
  - **Guided Tour (`src/components/GuidedTour.tsx`):** Step-by-step interactive walkthrough adapted to the signed-in role.

---

## Demo Accounts

| Role | Name | Email | Password | Visibility Scope |
| :--- | :--- | :--- | :--- | :--- |
| **HR Partner (`HR`)** | Meera Kapoor | `hr@talentmesh.demo` | `hr1234` | All projects, roles, and engineers |
| **Delivery Manager (`DM`)** | Rohan Deshmukh | `dm@talentmesh.demo` | `dm1234` | Own 3 BFSI projects, own roles, and assigned engineers |
| **Consultant (`CONSULTANT`)** | Ananya Sharma | `consultant@talentmesh.demo` | `con1234` | Projects, open roles, and skills only (no other engineers) |

*(One-click demo sign-in is also available on the login screen.)*

---

## Project Structure

```text
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── styles.css
    ├── types.ts
    ├── components/
    │   ├── AddProfileView.tsx
    │   ├── ColumnGraph.tsx
    │   ├── GuidedTour.tsx
    │   ├── LoginView.tsx
    │   ├── MessagesView.tsx
    │   ├── NotificationsPopover.tsx
    │   ├── PeopleView.tsx
    │   ├── ProfileSettingsModal.tsx
    │   └── SkillGapsView.tsx
    ├── data/
    │   ├── syntheticData.ts
    │   └── workspaceData.ts
    └── engine/
        ├── graphEngine.ts
        └── nlParser.ts
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**

### Run Locally
```powershell
npm install
npm run dev
```

### Production Build
```powershell
npm run build
```
