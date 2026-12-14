import { AppNotification, DemoAccount, MessageThread } from "../types";

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: "usr_hr_meera",
    name: "Meera Kapoor",
    email: "hr@talentmesh.demo",
    password: "hr1234",
    title: "HR Talent Partner",
    role: "HR",
    roleLabel: "HR Partner",
    department: "People & Resource Management",
    location: "Bengaluru",
    timezone: "IST (UTC+5:30)",
    availabilityStatus: "Available",
    bio: "Managing bench allocation, interview pipelines, and cross-practice staffing approvals.",
    summary: "See all projects, open roles, and all engineers across practices.",
    permissions: [
      "View all company projects, open roles, and every engineer",
      "Assign & move candidates through Shortlisted / Interviewing / Assigned",
      "Create new roles and onboard consultant profiles"
    ],
    notificationPrefs: {
      roleMatchAlerts: true,
      pipelineUpdates: true,
      directMessages: true,
      digestFrequency: "realtime"
    }
  },
  {
    id: "usr_dm_rohan",
    name: "Rohan Deshmukh",
    email: "dm@talentmesh.demo",
    password: "dm1234",
    title: "Delivery Manager",
    role: "DM",
    roleLabel: "Delivery Manager",
    department: "BFSI & Cloud Transformation",
    location: "Hyderabad",
    timezone: "IST (UTC+5:30)",
    availabilityStatus: "Reviewing",
    bio: "Leading Citadel Financial and Sterling Wealth AI delivery squads.",
    summary: "View only your own delivery projects, roles, and assigned engineers.",
    permissions: [
      "Access scoped to your 3 BFSI projects and their assigned engineers",
      "Raise new open roles for your projects and request HR staffing",
      "Collaborate with HR and your project engineers via Messages"
    ],
    notificationPrefs: {
      roleMatchAlerts: true,
      pipelineUpdates: true,
      directMessages: true,
      digestFrequency: "daily"
    }
  },
  {
    id: "usr_con_ananya",
    name: "Ananya Sharma",
    email: "consultant@talentmesh.demo",
    password: "con1234",
    title: "Principal AI Architect",
    role: "CONSULTANT",
    roleLabel: "Consultant",
    department: "AI & Data Engineering",
    location: "Bengaluru",
    timezone: "IST (UTC+5:30)",
    linkedEmployeeId: "emp_ananya",
    availabilityStatus: "Available",
    bio: "Led Neo4j AML Knowledge Graph and GraphRAG copilots in BFSI on AWS Bedrock.",
    summary: "View projects, open roles, and skills only — no visibility into other engineers.",
    permissions: [
      "Browse projects, required skills, and your own role match score",
      "Update your location, bio, and availability in Profile Settings",
      "Message HR and Delivery Managers directly (other engineers hidden)"
    ],
    notificationPrefs: {
      roleMatchAlerts: true,
      pipelineUpdates: true,
      directMessages: true,
      digestFrequency: "realtime"
    }
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "notif_1",
    targetRoles: ["HR", "DM"],
    title: "New bench availability",
    body: "Priya Venkatesh (Lead Data & AI Engineer) is now available immediately in Bengaluru.",
    timeLabel: "12m ago",
    category: "match",
    read: false,
    actionTab: "matchmaker",
    relatedDemandId: "dem_bfsi_data"
  },
  {
    id: "notif_2",
    targetRoles: ["HR"],
    title: "Staffing request from Delivery Manager",
    body: "Rohan Deshmukh asked to prioritize Ananya Sharma for Citadel Financial (BFSI GraphRAG Lead).",
    timeLabel: "38m ago",
    category: "message",
    read: false,
    actionTab: "messages",
    relatedThreadId: "thr_hr_dm"
  },
  {
    id: "notif_3",
    targetRoles: ["DM"],
    title: "2 transferable skill matches found",
    body: "Related-skill matching surfaced Ananya Sharma and Aditya Verma for BFSI GraphRAG Lead Architect.",
    timeLabel: "45m ago",
    category: "match",
    read: false,
    actionTab: "matchmaker",
    relatedDemandId: "dem_bfsi_kg"
  },
  {
    id: "notif_4",
    targetRoles: ["CONSULTANT"],
    title: "Top role match: 88% fit",
    body: "You matched BFSI GraphRAG Lead Architect (Citadel Financial) via Neo4j & AWS Bedrock.",
    timeLabel: "1h ago",
    category: "match",
    read: false,
    actionTab: "matchmaker",
    relatedDemandId: "dem_bfsi_kg"
  },
  {
    id: "notif_5",
    targetRoles: ["HR", "DM", "CONSULTANT"],
    title: "Weekly skill-gap summary ready",
    body: "Knowledge Graphs and LangGraph show the highest related-skill discovery lift across open roles.",
    timeLabel: "3h ago",
    category: "system",
    read: true,
    actionTab: "insights"
  }
];

export const INITIAL_THREADS: MessageThread[] = [
  {
    id: "thr_hr_dm",
    title: "Citadel Financial — BFSI Staffing",
    participantName: "Rohan Deshmukh",
    participantTitle: "Delivery Manager · BFSI",
    participantRole: "DM",
    linkedDemandId: "dem_bfsi_kg",
    unreadCount: 1,
    online: true,
    messages: [
      {
        id: "m1",
        senderId: "usr_dm_rohan",
        senderName: "Rohan Deshmukh",
        senderRole: "DM",
        text: "Hi Meera, Citadel Financial moved up their GraphRAG kickoff to Jan 8. Can we lock Ananya Sharma if she rolls off by Dec 28?",
        timestamp: "10:14 AM",
        attachedRoleLabel: "BFSI GraphRAG Lead Architect"
      },
      {
        id: "m2",
        senderId: "usr_hr_meera",
        senderName: "Meera Kapoor",
        senderRole: "HR",
        text: "Checking her current project wrap-up now. She is an 88% match with Neo4j + BFSI experience.",
        timestamp: "10:21 AM"
      },
      {
        id: "m3",
        senderId: "usr_dm_rohan",
        senderName: "Rohan Deshmukh",
        senderRole: "DM",
        text: "Great—please ping me once she confirms availability for a quick client intro.",
        timestamp: "10:28 AM"
      }
    ]
  },
  {
    id: "thr_ananya",
    title: "Ananya Sharma — Roll-off & Role Fit",
    participantName: "Ananya Sharma",
    participantTitle: "Principal AI Architect · Bengaluru",
    participantRole: "CONSULTANT",
    linkedDemandId: "dem_bfsi_kg",
    unreadCount: 1,
    online: true,
    messages: [
      {
        id: "m4",
        senderId: "usr_hr_meera",
        senderName: "Meera Kapoor",
        senderRole: "HR",
        text: "Hi Ananya, we have a critical BFSI GraphRAG Lead Architect role at Citadel Financial starting Jan 8. Are you on track to roll off Dec 28?",
        timestamp: "11:05 AM",
        attachedRoleLabel: "BFSI GraphRAG Lead Architect"
      },
      {
        id: "m5",
        senderId: "usr_con_ananya",
        senderName: "Ananya Sharma",
        senderRole: "CONSULTANT",
        text: "Yes! Handover finishes Dec 28. Happy to review the Citadel scope and join the intro call.",
        timestamp: "11:18 AM"
      }
    ]
  },
  {
    id: "thr_ananya_dm",
    title: "Rohan Deshmukh — Citadel Project Scope",
    participantName: "Rohan Deshmukh",
    participantTitle: "Delivery Manager · BFSI",
    participantRole: "DM",
    linkedDemandId: "dem_bfsi_kg",
    unreadCount: 1,
    online: true,
    messages: [
      {
        id: "m5b",
        senderId: "usr_dm_rohan",
        senderName: "Rohan Deshmukh",
        senderRole: "DM",
        text: "Hi Ananya, sharing the Citadel Financial GraphRAG role scope so you can check the Neo4j + AWS requirements.",
        timestamp: "12:05 PM",
        attachedRoleLabel: "BFSI GraphRAG Lead Architect"
      }
    ]
  },
  {
    id: "thr_priya",
    title: "Priya Venkatesh — Bench Allocation",
    participantName: "Priya Venkatesh",
    participantTitle: "Lead Data & AI Engineer · Bengaluru",
    participantRole: "CONSULTANT",
    linkedDemandId: "dem_bfsi_data",
    unreadCount: 0,
    online: false,
    messages: [
      {
        id: "m6",
        senderId: "usr_hr_meera",
        senderName: "Meera Kapoor",
        senderRole: "HR",
        text: "Hi Priya, Sterling Wealth needs an Azure OpenAI & Databricks Lead starting Dec 20. Sharing the role details with you.",
        timestamp: "Yesterday",
        attachedRoleLabel: "Azure OpenAI & Lakehouse Lead"
      }
    ]
  },
  {
    id: "thr_rohan_k",
    title: "Rohan Kulkarni — Clinical GenAI Pod",
    participantName: "Rohan Kulkarni",
    participantTitle: "Senior GenAI Engineer · Pune",
    participantRole: "CONSULTANT",
    linkedDemandId: "dem_health_rag",
    unreadCount: 0,
    online: true,
    messages: [
      {
        id: "m7",
        senderId: "usr_dm_rohan",
        senderName: "Rohan Deshmukh",
        senderRole: "DM",
        text: "BioVantage Health is looking for LangGraph + FastAPI experience. Your Clinical Trials GraphRAG background is a direct fit.",
        timestamp: "Yesterday",
        attachedRoleLabel: "Clinical GenAI & LangGraph Pod"
      }
    ]
  }
];
