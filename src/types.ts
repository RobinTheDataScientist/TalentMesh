export type NodeType =
  | "Demand"
  | "Employee"
  | "Skill"
  | "Project"
  | "Domain"
  | "Certification";

export type UserRole = "HR" | "DM" | "CONSULTANT";

export interface NotificationPrefs {
  roleMatchAlerts: boolean;
  pipelineUpdates: boolean;
  directMessages: boolean;
  digestFrequency: "realtime" | "daily" | "weekly";
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  title: string;
  role: UserRole;
  department: string;
  location: string;
  timezone: string;
  bio: string;
  linkedEmployeeId?: string;
  availabilityStatus: "Available" | "In Delivery" | "Reviewing";
  notificationPrefs: NotificationPrefs;
}

export interface DemoAccount extends UserSession {
  password: string;
  roleLabel: string;
  summary: string;
  permissions: string[];
}

export type AssignmentStatus = "Shortlisted" | "Interviewing" | "Assigned";

export interface AppNotification {
  id: string;
  targetRoles: UserRole[];
  title: string;
  body: string;
  timeLabel: string;
  category: "match" | "pipeline" | "message" | "system";
  read: boolean;
  actionTab?: "matchmaker" | "talent" | "ingest" | "insights" | "messages";
  relatedDemandId?: string;
  relatedThreadId?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  timestamp: string;
  attachedRoleLabel?: string;
}

export interface MessageThread {
  id: string;
  title: string;
  participantName: string;
  participantTitle: string;
  participantRole: UserRole;
  linkedDemandId?: string;
  unreadCount: number;
  online: boolean;
  messages: ChatMessage[];
}

export interface DomainNode {
  id: string;
  type: "Domain";
  label: string;
  description: string;
}

export interface CertificationNode {
  id: string;
  type: "Certification";
  label: string;
  issuer: string;
}

export interface SkillNode {
  id: string;
  type: "Skill";
  label: string;
  category: string;
}

export interface SkillRelation {
  source: string;
  target: string;
  type: "SUBSKILL_OF" | "RELATED_TO";
  weight: number;
}

export interface ProjectNode {
  id: string;
  type: "Project";
  label: string;
  client: string;
  domain: string;
  status: "Active" | "Completed";
  ownerDmId?: string;
}

export interface EmployeeSkillRef {
  id: string;
  level: number;
  years: number;
}

export interface EmployeeProjectRef {
  id: string;
  role: string;
}

export interface EmployeeNode {
  id: string;
  type: "Employee";
  label: string;
  role: string;
  grade: "Junior" | "Mid-Senior" | "Senior" | "Lead" | "Principal" | "Director";
  location: string;
  availabilityDate: string;
  utilization: number;
  experienceYears: number;
  bio: string;
  skills: EmployeeSkillRef[];
  projects: EmployeeProjectRef[];
  certs: string[];
  isCustom?: boolean;
}

export interface DemandNode {
  id: string;
  type: "Demand";
  label: string;
  client: string;
  domain: string | null;
  minGrade?: string | null;
  location?: string;
  targetStartDate?: string;
  priority?: "Critical" | "High" | "Medium";
  description?: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  ownerDmId?: string;
  isCustom?: boolean;
}

export interface GraphNodeMeta {
  isRoot?: boolean;
  isFocused?: boolean;
  isRequired?: boolean;
  isAdjacent?: boolean;
  matchScore?: number;
  rank?: number;
}

export type AnyGraphNode = (
  | DomainNode
  | CertificationNode
  | SkillNode
  | ProjectNode
  | EmployeeNode
  | DemandNode
) & GraphNodeMeta;

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: string;
  weight?: number;
  level?: number;
  role?: string;
  priority?: string;
  highlight?: boolean;
  kind?: "exact" | "adjacent" | "bridge" | "domain";
}

export interface Subgraph {
  nodes: AnyGraphNode[];
  edges: GraphEdge[];
}

export interface SkillBridgeStep {
  from: string;
  to: string;
  type: string;
  direction: "out" | "in";
}

export interface SkillBridge {
  hops: number;
  weight: number;
  steps: SkillBridgeStep[];
}

export interface ExactSkillMatch {
  skillId: string;
  label: string;
  level: number;
  years: number;
}

export interface AdjacentSkillMatch {
  requiredSkillId: string;
  requiredLabel: string;
  employeeSkillId: string;
  employeeSkillLabel: string;
  employeeSkillLevel: number;
  hops: number;
  weight: number;
  steps: SkillBridgeStep[];
}

export interface DomainProjectMatch {
  projectId: string;
  projectLabel: string;
  role: string;
  domainId: string;
  domainLabel: string;
}

export interface CandidateMatch {
  employee: EmployeeNode;
  totalScore: number;
  keywordTotalScore: number;
  graphDiscoveryLift: number;
  discoveredByGraphOnly: boolean;
  breakdown: {
    skillScore: number;
    domainScore: number;
    availabilityScore: number;
    seniorityScore: number;
  };
  exactMatches: ExactSkillMatch[];
  adjacentMatches: AdjacentSkillMatch[];
  niceMatches: { skillId: string; label: string; exact: boolean }[];
  missingSkills: { skillId: string; label: string }[];
  domainMatched: boolean;
  domainProjects: DomainProjectMatch[];
  daysUntilAvail: number;
  availBadge: string;
}

export interface SkillGapRow {
  skillId: string;
  label: string;
  demandCount: number;
  directSupply: number;
  adjacentSupply: number;
}

export interface GraphInsights {
  benchNow: number;
  rolling30: number;
  bookedLong: number;
  gapRows: SkillGapRow[];
  keywordQualifiedTotal: number;
  graphQualifiedTotal: number;
  graphLiftPct: number;
}

export interface SyntheticDataset {
  TODAY: string;
  DOMAINS: DomainNode[];
  CERTIFICATIONS: CertificationNode[];
  SKILLS: SkillNode[];
  SKILL_RELATIONS: SkillRelation[];
  PROJECTS: ProjectNode[];
  EMPLOYEES: EmployeeNode[];
  DEMANDS: DemandNode[];
}
