import { CandidateMatch, DemandNode } from "../types";
import { KnowledgeGraphEngine } from "./graphEngine";

const SKILL_ALIASES: Record<string, string> = {
  genai: "sk_genai",
  "generative ai": "sk_genai",
  llm: "sk_genai",
  llms: "sk_genai",
  graphrag: "sk_rag",
  "graph rag": "sk_rag",
  rag: "sk_rag",
  langgraph: "sk_langgraph",
  langchain: "sk_langchain",
  "knowledge graph": "sk_kg",
  "knowledge graphs": "sk_kg",
  ontology: "sk_kg",
  neo4j: "sk_neo4j",
  cypher: "sk_cypher",
  sparql: "sk_sparql",
  rdf: "sk_sparql",
  nlp: "sk_nlp",
  pytorch: "sk_pytorch",
  mlops: "sk_mlops",
  "vector db": "sk_vectordb",
  "vector database": "sk_vectordb",
  "vector databases": "sk_vectordb",
  pinecone: "sk_vectordb",
  python: "sk_python",
  fastapi: "sk_fastapi",
  java: "sk_java",
  "spring boot": "sk_spring",
  spring: "sk_spring",
  typescript: "sk_ts",
  react: "sk_react",
  "node.js": "sk_node",
  nodejs: "sk_node",
  microservices: "sk_microservices",
  spark: "sk_spark",
  "apache spark": "sk_spark",
  databricks: "sk_databricks",
  snowflake: "sk_snowflake",
  kafka: "sk_kafka",
  sql: "sk_sql",
  aws: "sk_aws",
  bedrock: "sk_bedrock",
  "aws bedrock": "sk_bedrock",
  gcp: "sk_gcp",
  "google cloud": "sk_gcp",
  "vertex ai": "sk_vertex",
  vertex: "sk_vertex",
  azure: "sk_azure",
  "azure openai": "sk_azure_openai",
  kubernetes: "sk_k8s",
  k8s: "sk_k8s",
  terraform: "sk_terraform",
  "system architecture": "sk_sysdesign",
  architecture: "sk_sysdesign"
};

const DOMAIN_ALIASES: Record<string, string> = {
  bfsi: "dom_bfsi",
  banking: "dom_bfsi",
  finance: "dom_bfsi",
  financial: "dom_bfsi",
  wealth: "dom_bfsi",
  insurance: "dom_bfsi",
  fintech: "dom_bfsi",
  aml: "dom_bfsi",
  healthcare: "dom_health",
  health: "dom_health",
  clinical: "dom_health",
  pharma: "dom_health",
  hipaa: "dom_health",
  retail: "dom_retail",
  ecommerce: "dom_retail",
  "e-commerce": "dom_retail",
  omnichannel: "dom_retail",
  telecom: "dom_telecom",
  "5g": "dom_telecom",
  telco: "dom_telecom",
  manufacturing: "dom_mfg",
  factory: "dom_mfg",
  iot: "dom_mfg"
};

const CERT_ALIASES: Record<string, string> = {
  "aws solutions architect": "cert_aws_sa",
  "google cloud ml": "cert_gcp_ml",
  "neo4j certified": "cert_neo4j",
  "azure ai engineer": "cert_azure_ai",
  kubernetes: "cert_cka",
  cka: "cert_cka",
  databricks: "cert_databricks",
  togaf: "cert_togaf",
  pmp: "cert_pmp"
};

const LOCATIONS = ["Bengaluru", "Hyderabad", "Pune", "London", "New York", "Toronto"];

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface ExtractedEntities {
  requiredSkills: string[];
  domain: string | null;
  maxDays: number | null;
  minGrade: "Senior" | "Lead" | "Principal" | null;
  location: string | null;
  certs: string[];
  includeAdjacent: boolean;
  summaryLabels: string[];
}

export function extractEntitiesFromText(
  text: string,
  engine: KnowledgeGraphEngine
): ExtractedEntities {
  const lower = (text || "").toLowerCase();
  const skillIds = new Set<string>();

  const sortedSkillKeys = Object.keys(SKILL_ALIASES).sort((a, b) => b.length - a.length);
  for (const alias of sortedSkillKeys) {
    const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(alias)}([^a-z0-9]|$)`, "i");
    if (pattern.test(lower)) {
      skillIds.add(SKILL_ALIASES[alias]);
    }
  }

  let domainId: string | null = null;
  for (const alias of Object.keys(DOMAIN_ALIASES)) {
    const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(alias)}([^a-z0-9]|$)`, "i");
    if (pattern.test(lower)) {
      domainId = DOMAIN_ALIASES[alias];
      break;
    }
  }

  let maxDays: number | null = null;
  if (/\b(now|immediate|immediately|bench|today)\b/i.test(lower)) {
    maxDays = 0;
  } else {
    const dayMatch = lower.match(/\b(?:within|in|next)\s+(\d+)\s*days?\b/i);
    const weekMatch = lower.match(/\b(?:within|in|next)\s+(\d+)\s*weeks?\b/i);
    if (dayMatch) maxDays = parseInt(dayMatch[1], 10);
    else if (weekMatch) maxDays = parseInt(weekMatch[1], 10) * 7;
    else if (/rolling\s*off|soon/i.test(lower)) maxDays = 21;
  }

  let minGrade: "Senior" | "Lead" | "Principal" | null = null;
  if (/\bprincipal\b/i.test(lower)) minGrade = "Principal";
  else if (/\blead\b|\barchitect\b/i.test(lower)) minGrade = "Lead";
  else if (/\bsenior\b|\bsr\.?\b/i.test(lower)) minGrade = "Senior";

  let location: string | null = null;
  for (const loc of LOCATIONS) {
    if (lower.includes(loc.toLowerCase())) {
      location = loc;
      break;
    }
  }

  const certs: string[] = [];
  for (const cAlias of Object.keys(CERT_ALIASES)) {
    if (lower.includes(cAlias)) certs.push(CERT_ALIASES[cAlias]);
  }

  const disableAdjacent = /\bexact\s+only\b|\bno\s+adjacent\b/i.test(lower);

  return {
    requiredSkills: Array.from(skillIds),
    domain: domainId,
    maxDays,
    minGrade,
    location,
    certs: Array.from(new Set(certs)),
    includeAdjacent: !disableAdjacent,
    summaryLabels: Array.from(skillIds).map((id) => engine.nodes.get(id)?.label || id)
  };
}

export interface ParsedNaturalQuery {
  spec: DemandNode;
  filters: {
    maxDays: number | null;
    location: string | null;
    includeAdjacent: boolean;
  };
  interpreted: {
    skills: string[];
    domain: string | null;
    minGrade: string | null;
    maxDays: number | null;
    location: string | null;
  };
}

export function parseNaturalQuery(
  promptText: string,
  engine: KnowledgeGraphEngine
): ParsedNaturalQuery {
  const extracted = extractEntitiesFromText(promptText, engine);
  const domainNode = extracted.domain ? engine.nodes.get(extracted.domain) : null;

  return {
    spec: {
      id: "nl_query_active",
      type: "Demand",
      label: promptText.length > 48 ? promptText.slice(0, 45) + "..." : promptText,
      client: "Custom Search",
      domain: extracted.domain,
      minGrade: extracted.minGrade,
      requiredSkills: extracted.requiredSkills,
      niceToHaveSkills: []
    },
    filters: {
      maxDays: extracted.maxDays,
      location: extracted.location,
      includeAdjacent: extracted.includeAdjacent
    },
    interpreted: {
      skills: extracted.summaryLabels,
      domain: domainNode ? domainNode.label : null,
      minGrade: extracted.minGrade,
      maxDays: extracted.maxDays,
      location: extracted.location
    }
  };
}

export async function generateOptionalSummaryNote(
  apiKey: string,
  queryLabel: string,
  topResults: CandidateMatch[]
): Promise<string | null> {
  if (!apiKey) return null;
  const shortlistText = topResults
    .slice(0, 4)
    .map((r, i) => {
      const exact = r.exactMatches.map((m) => m.label).join(", ") || "None";
      const adj =
        r.adjacentMatches
          .map((a) => `${a.employeeSkillLabel}->${a.requiredLabel}`)
          .join(", ") || "None";
      return `${i + 1}. ${r.employee.label} (${r.employee.role}, ${r.employee.location}, ${r.totalScore}%, ${r.availBadge}) | Exact: ${exact} | Related: ${adj} | Domain Match: ${r.domainMatched}`;
    })
    .join("\n");

  const prompt = `Write 3 concise staffing recommendation bullets for an HR partner explaining the best fits and any transferable skills.\n\nRole: ${queryLabel}\nCandidates:\n${shortlistText}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.25, maxOutputTokens: 260 }
    })
  });

  if (!res.ok) throw new Error(`API returned ${res.status}`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
}
