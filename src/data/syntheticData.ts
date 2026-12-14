import { SyntheticDataset } from "../types";

export const SYNTHETIC_DATA: SyntheticDataset = {
  TODAY: "2026-12-14",

  DOMAINS: [
    { id: "dom_bfsi", type: "Domain", label: "BFSI", description: "Banking, Financial Services & Insurance" },
    { id: "dom_health", type: "Domain", label: "Healthcare", description: "Provider, Payer & Life Sciences" },
    { id: "dom_retail", type: "Domain", label: "Retail & E-Commerce", description: "Omnichannel, Supply Chain & Loyalty" },
    { id: "dom_telecom", type: "Domain", label: "Telecom", description: "5G Network Ops, BSS/OSS & Customer Care" },
    { id: "dom_mfg", type: "Domain", label: "Manufacturing", description: "Smart Factory, IoT & Predictive Maintenance" }
  ],

  CERTIFICATIONS: [
    { id: "cert_aws_sa", type: "Certification", label: "AWS Solutions Architect Pro", issuer: "AWS" },
    { id: "cert_gcp_ml", type: "Certification", label: "Google Cloud ML Engineer", issuer: "Google Cloud" },
    { id: "cert_neo4j", type: "Certification", label: "Neo4j Certified Professional", issuer: "Neo4j" },
    { id: "cert_azure_ai", type: "Certification", label: "Azure AI Engineer Associate", issuer: "Microsoft" },
    { id: "cert_cka", type: "Certification", label: "Certified Kubernetes Admin", issuer: "CNCF" },
    { id: "cert_databricks", type: "Certification", label: "Databricks Data Engineer Pro", issuer: "Databricks" },
    { id: "cert_togaf", type: "Certification", label: "TOGAF Enterprise Architect", issuer: "The Open Group" },
    { id: "cert_pmp", type: "Certification", label: "PMP Certified", issuer: "PMI" }
  ],

  SKILLS: [
    { id: "sk_genai", type: "Skill", label: "GenAI", category: "AI & Data" },
    { id: "sk_rag", type: "Skill", label: "GraphRAG", category: "AI & Data" },
    { id: "sk_langgraph", type: "Skill", label: "LangGraph", category: "AI & Data" },
    { id: "sk_langchain", type: "Skill", label: "LangChain", category: "AI & Data" },
    { id: "sk_kg", type: "Skill", label: "Knowledge Graphs", category: "AI & Data" },
    { id: "sk_neo4j", type: "Skill", label: "Neo4j", category: "AI & Data" },
    { id: "sk_cypher", type: "Skill", label: "Cypher", category: "AI & Data" },
    { id: "sk_sparql", type: "Skill", label: "RDF / SPARQL", category: "AI & Data" },
    { id: "sk_nlp", type: "Skill", label: "NLP", category: "AI & Data" },
    { id: "sk_pytorch", type: "Skill", label: "PyTorch", category: "AI & Data" },
    { id: "sk_mlops", type: "Skill", label: "MLOps", category: "AI & Data" },
    { id: "sk_vectordb", type: "Skill", label: "Vector Databases", category: "AI & Data" },

    { id: "sk_python", type: "Skill", label: "Python", category: "Engineering" },
    { id: "sk_fastapi", type: "Skill", label: "FastAPI", category: "Engineering" },
    { id: "sk_java", type: "Skill", label: "Java", category: "Engineering" },
    { id: "sk_spring", type: "Skill", label: "Spring Boot", category: "Engineering" },
    { id: "sk_ts", type: "Skill", label: "TypeScript", category: "Engineering" },
    { id: "sk_react", type: "Skill", label: "React", category: "Engineering" },
    { id: "sk_node", type: "Skill", label: "Node.js", category: "Engineering" },
    { id: "sk_microservices", type: "Skill", label: "Microservices", category: "Architecture" },

    { id: "sk_spark", type: "Skill", label: "Apache Spark", category: "Data Platform" },
    { id: "sk_databricks", type: "Skill", label: "Databricks", category: "Data Platform" },
    { id: "sk_snowflake", type: "Skill", label: "Snowflake", category: "Data Platform" },
    { id: "sk_kafka", type: "Skill", label: "Kafka", category: "Data Platform" },
    { id: "sk_sql", type: "Skill", label: "SQL", category: "Data Platform" },

    { id: "sk_aws", type: "Skill", label: "AWS", category: "Cloud & DevOps" },
    { id: "sk_bedrock", type: "Skill", label: "AWS Bedrock", category: "Cloud & DevOps" },
    { id: "sk_gcp", type: "Skill", label: "Google Cloud", category: "Cloud & DevOps" },
    { id: "sk_vertex", type: "Skill", label: "Vertex AI", category: "Cloud & DevOps" },
    { id: "sk_azure", type: "Skill", label: "Azure", category: "Cloud & DevOps" },
    { id: "sk_azure_openai", type: "Skill", label: "Azure OpenAI", category: "Cloud & DevOps" },
    { id: "sk_k8s", type: "Skill", label: "Kubernetes", category: "Cloud & DevOps" },
    { id: "sk_terraform", type: "Skill", label: "Terraform", category: "Cloud & DevOps" },
    { id: "sk_sysdesign", type: "Skill", label: "System Architecture", category: "Architecture" }
  ],

  SKILL_RELATIONS: [
    { source: "sk_rag", target: "sk_genai", type: "SUBSKILL_OF", weight: 0.9 },
    { source: "sk_rag", target: "sk_kg", type: "SUBSKILL_OF", weight: 0.9 },
    { source: "sk_langgraph", target: "sk_genai", type: "SUBSKILL_OF", weight: 0.85 },
    { source: "sk_langchain", target: "sk_genai", type: "SUBSKILL_OF", weight: 0.85 },
    { source: "sk_langgraph", target: "sk_langchain", type: "RELATED_TO", weight: 0.85 },
    { source: "sk_neo4j", target: "sk_kg", type: "SUBSKILL_OF", weight: 0.9 },
    { source: "sk_cypher", target: "sk_neo4j", type: "SUBSKILL_OF", weight: 0.9 },
    { source: "sk_sparql", target: "sk_kg", type: "SUBSKILL_OF", weight: 0.85 },
    { source: "sk_nlp", target: "sk_genai", type: "RELATED_TO", weight: 0.75 },
    { source: "sk_pytorch", target: "sk_nlp", type: "RELATED_TO", weight: 0.75 },
    { source: "sk_vectordb", target: "sk_rag", type: "RELATED_TO", weight: 0.8 },
    { source: "sk_mlops", target: "sk_genai", type: "RELATED_TO", weight: 0.7 },
    { source: "sk_bedrock", target: "sk_aws", type: "SUBSKILL_OF", weight: 0.9 },
    { source: "sk_bedrock", target: "sk_genai", type: "RELATED_TO", weight: 0.8 },
    { source: "sk_vertex", target: "sk_gcp", type: "SUBSKILL_OF", weight: 0.9 },
    { source: "sk_vertex", target: "sk_genai", type: "RELATED_TO", weight: 0.8 },
    { source: "sk_azure_openai", target: "sk_azure", type: "SUBSKILL_OF", weight: 0.9 },
    { source: "sk_azure_openai", target: "sk_genai", type: "RELATED_TO", weight: 0.85 },
    { source: "sk_fastapi", target: "sk_python", type: "SUBSKILL_OF", weight: 0.9 },
    { source: "sk_spring", target: "sk_java", type: "SUBSKILL_OF", weight: 0.9 },
    { source: "sk_react", target: "sk_ts", type: "RELATED_TO", weight: 0.85 },
    { source: "sk_node", target: "sk_ts", type: "RELATED_TO", weight: 0.8 },
    { source: "sk_databricks", target: "sk_spark", type: "SUBSKILL_OF", weight: 0.85 },
    { source: "sk_snowflake", target: "sk_sql", type: "RELATED_TO", weight: 0.8 },
    { source: "sk_k8s", target: "sk_aws", type: "RELATED_TO", weight: 0.65 },
    { source: "sk_terraform", target: "sk_k8s", type: "RELATED_TO", weight: 0.7 },
    { source: "sk_microservices", target: "sk_sysdesign", type: "SUBSKILL_OF", weight: 0.85 }
  ],

  PROJECTS: [
    { id: "prj_corebank", type: "Project", label: "Core Banking Modernization", client: "FinEdge Global", domain: "dom_bfsi", status: "Active", ownerDmId: "usr_dm_rohan" },
    { id: "prj_aml_kg", type: "Project", label: "AML Fraud Knowledge Graph", client: "Apex Capital", domain: "dom_bfsi", status: "Completed", ownerDmId: "usr_dm_rohan" },
    { id: "prj_wealth_ai", type: "Project", label: "Wealth Advisor GenAI Copilot", client: "Meridian Bank", domain: "dom_bfsi", status: "Active", ownerDmId: "usr_dm_rohan" },
    { id: "prj_clinical_rag", type: "Project", label: "Clinical Trials GraphRAG", client: "NovaBio Pharma", domain: "dom_health", status: "Active", ownerDmId: "usr_dm_other" },
    { id: "prj_claims_auto", type: "Project", label: "HIPAA Claims Triage Platform", client: "CareShield", domain: "dom_health", status: "Completed", ownerDmId: "usr_dm_other" },
    { id: "prj_omni_rec", type: "Project", label: "Omnichannel Search & Recs", client: "ShopSphere", domain: "dom_retail", status: "Active", ownerDmId: "usr_dm_other" },
    { id: "prj_supply_twin", type: "Project", label: "Supply Chain Digital Twin", client: "Velox Retail", domain: "dom_retail", status: "Completed", ownerDmId: "usr_dm_other" },
    { id: "prj_5g_rca", type: "Project", label: "5G Network Fault RCA Graph", client: "TelcoOne", domain: "dom_telecom", status: "Active", ownerDmId: "usr_dm_other" },
    { id: "prj_churn_ml", type: "Project", label: "Real-Time Churn Telemetry", client: "AirWave", domain: "dom_telecom", status: "Completed", ownerDmId: "usr_dm_other" },
    { id: "prj_iot_maint", type: "Project", label: "Smart Factory Predictive Ops", client: "Titan Motors", domain: "dom_mfg", status: "Active", ownerDmId: "usr_dm_other" },
    { id: "prj_erp_mesh", type: "Project", label: "Enterprise Data Mesh", client: "Kestrel Heavy Ind.", domain: "dom_mfg", status: "Completed", ownerDmId: "usr_dm_other" }
  ],

  EMPLOYEES: [
    {
      id: "emp_ananya",
      type: "Employee",
      label: "Ananya Sharma",
      role: "Principal AI Architect",
      grade: "Principal",
      location: "Bengaluru",
      availabilityDate: "2026-12-28",
      utilization: 85,
      experienceYears: 11,
      bio: "Led Neo4j AML Knowledge Graph and GraphRAG copilots in BFSI on AWS Bedrock.",
      skills: [
        { id: "sk_neo4j", level: 5, years: 4 },
        { id: "sk_cypher", level: 5, years: 4 },
        { id: "sk_rag", level: 5, years: 2 },
        { id: "sk_python", level: 5, years: 8 },
        { id: "sk_aws", level: 4, years: 6 },
        { id: "sk_bedrock", level: 4, years: 2 },
        { id: "sk_sysdesign", level: 5, years: 7 }
      ],
      projects: [
        { id: "prj_aml_kg", role: "Lead Graph Architect" },
        { id: "prj_wealth_ai", role: "AI Solution Architect" }
      ],
      certs: ["cert_neo4j", "cert_aws_sa"]
    },
    {
      id: "emp_rohan",
      type: "Employee",
      label: "Rohan Kulkarni",
      role: "Senior GenAI Engineer",
      grade: "Senior",
      location: "Pune",
      availabilityDate: "2026-12-14",
      utilization: 0,
      experienceYears: 7,
      bio: "Bench-ready LLM engineer specializing in LangGraph, FastAPI, Vector DBs, and Clinical RAG.",
      skills: [
        { id: "sk_python", level: 5, years: 6 },
        { id: "sk_fastapi", level: 5, years: 4 },
        { id: "sk_langgraph", level: 5, years: 2 },
        { id: "sk_langchain", level: 5, years: 3 },
        { id: "sk_vectordb", level: 4, years: 3 },
        { id: "sk_gcp", level: 4, years: 4 },
        { id: "sk_vertex", level: 4, years: 2 }
      ],
      projects: [
        { id: "prj_clinical_rag", role: "GenAI Tech Lead" },
        { id: "prj_claims_auto", role: "ML Engineer" }
      ],
      certs: ["cert_gcp_ml"]
    },
    {
      id: "emp_meera",
      type: "Employee",
      label: "Meera Nair",
      role: "Lead Cloud & Data Architect",
      grade: "Lead",
      location: "Hyderabad",
      availabilityDate: "2027-01-05",
      utilization: 90,
      experienceYears: 10,
      bio: "Enterprise BFSI Cloud Architect experienced with Core Banking, Kafka, Kubernetes, and AWS.",
      skills: [
        { id: "sk_aws", level: 5, years: 7 },
        { id: "sk_k8s", level: 5, years: 5 },
        { id: "sk_terraform", level: 4, years: 5 },
        { id: "sk_kafka", level: 4, years: 5 },
        { id: "sk_java", level: 4, years: 7 },
        { id: "sk_microservices", level: 5, years: 6 },
        { id: "sk_sysdesign", level: 5, years: 6 }
      ],
      projects: [
        { id: "prj_corebank", role: "Cloud Architect" },
        { id: "prj_aml_kg", role: "Platform Architect" }
      ],
      certs: ["cert_aws_sa", "cert_cka", "cert_togaf"]
    },
    {
      id: "emp_david",
      type: "Employee",
      label: "David Chen",
      role: "Senior Knowledge Graph Engineer",
      grade: "Senior",
      location: "New York",
      availabilityDate: "2026-12-20",
      utilization: 60,
      experienceYears: 8,
      bio: "Semantic web & ontology specialist building RDF/SPARQL and Neo4j digital twins.",
      skills: [
        { id: "sk_kg", level: 5, years: 5 },
        { id: "sk_sparql", level: 5, years: 5 },
        { id: "sk_neo4j", level: 4, years: 3 },
        { id: "sk_python", level: 4, years: 6 },
        { id: "sk_nlp", level: 4, years: 4 },
        { id: "sk_azure", level: 3, years: 3 }
      ],
      projects: [
        { id: "prj_supply_twin", role: "Ontology Engineer" },
        { id: "prj_5g_rca", role: "Graph Consultant" }
      ],
      certs: ["cert_neo4j"]
    },
    {
      id: "emp_priya",
      type: "Employee",
      label: "Priya Venkatesh",
      role: "Lead Data & AI Engineer",
      grade: "Lead",
      location: "Bengaluru",
      availabilityDate: "2026-12-14",
      utilization: 10,
      experienceYears: 9,
      bio: "Immediately available Lead Engineer bridging Databricks Lakehouse, Azure OpenAI, and BFSI analytics.",
      skills: [
        { id: "sk_python", level: 5, years: 7 },
        { id: "sk_spark", level: 5, years: 6 },
        { id: "sk_databricks", level: 5, years: 5 },
        { id: "sk_azure", level: 5, years: 6 },
        { id: "sk_azure_openai", level: 4, years: 2 },
        { id: "sk_sql", level: 5, years: 8 },
        { id: "sk_mlops", level: 4, years: 4 }
      ],
      projects: [
        { id: "prj_wealth_ai", role: "Data & AI Lead" },
        { id: "prj_corebank", role: "Senior Data Engineer" }
      ],
      certs: ["cert_databricks", "cert_azure_ai"]
    },
    {
      id: "emp_arjun",
      type: "Employee",
      label: "Arjun Malhotra",
      role: "Full-Stack GenAI Developer",
      grade: "Mid-Senior",
      location: "Bengaluru",
      availabilityDate: "2026-12-22",
      utilization: 75,
      experienceYears: 5,
      bio: "Builds production GenAI interfaces in React/TypeScript paired with FastAPI & LangChain.",
      skills: [
        { id: "sk_react", level: 5, years: 4 },
        { id: "sk_ts", level: 5, years: 4 },
        { id: "sk_node", level: 4, years: 4 },
        { id: "sk_python", level: 4, years: 4 },
        { id: "sk_fastapi", level: 4, years: 3 },
        { id: "sk_langchain", level: 4, years: 2 },
        { id: "sk_genai", level: 4, years: 2 }
      ],
      projects: [
        { id: "prj_wealth_ai", role: "Full-Stack AI Dev" },
        { id: "prj_omni_rec", role: "Frontend Lead" }
      ],
      certs: []
    },
    {
      id: "emp_elena",
      type: "Employee",
      label: "Elena Rostova",
      role: "Principal ML Scientist",
      grade: "Principal",
      location: "London",
      availabilityDate: "2027-01-12",
      utilization: 95,
      experienceYears: 12,
      bio: "NLP & PyTorch researcher leading biomedical entity extraction and clinical GraphRAG.",
      skills: [
        { id: "sk_pytorch", level: 5, years: 7 },
        { id: "sk_nlp", level: 5, years: 8 },
        { id: "sk_rag", level: 5, years: 3 },
        { id: "sk_kg", level: 4, years: 4 },
        { id: "sk_python", level: 5, years: 10 },
        { id: "sk_mlops", level: 4, years: 4 },
        { id: "sk_gcp", level: 4, years: 5 }
      ],
      projects: [
        { id: "prj_clinical_rag", role: "Principal Scientist" },
        { id: "prj_claims_auto", role: "NLP Architect" }
      ],
      certs: ["cert_gcp_ml"]
    },
    {
      id: "emp_karthik",
      type: "Employee",
      label: "Karthik Subramanian",
      role: "Senior Java & Microservices Lead",
      grade: "Lead",
      location: "Hyderabad",
      availabilityDate: "2026-12-14",
      utilization: 0,
      experienceYears: 9,
      bio: "Available immediately; deep BFSI payments & event-driven Spring Boot / Kafka specialist.",
      skills: [
        { id: "sk_java", level: 5, years: 9 },
        { id: "sk_spring", level: 5, years: 7 },
        { id: "sk_kafka", level: 5, years: 5 },
        { id: "sk_microservices", level: 5, years: 6 },
        { id: "sk_k8s", level: 4, years: 4 },
        { id: "sk_aws", level: 4, years: 4 },
        { id: "sk_sql", level: 4, years: 7 }
      ],
      projects: [{ id: "prj_corebank", role: "Backend Tech Lead" }],
      certs: ["cert_cka"]
    },
    {
      id: "emp_sara",
      type: "Employee",
      label: "Sara Al-Mansoor",
      role: "Cloud AI Engineer",
      grade: "Senior",
      location: "London",
      availabilityDate: "2026-12-30",
      utilization: 80,
      experienceYears: 6,
      bio: "Azure OpenAI & LangGraph specialist with strong BFSI and Telecom customer-care deployments.",
      skills: [
        { id: "sk_azure", level: 5, years: 5 },
        { id: "sk_azure_openai", level: 5, years: 2 },
        { id: "sk_langgraph", level: 4, years: 2 },
        { id: "sk_python", level: 4, years: 5 },
        { id: "sk_fastapi", level: 4, years: 3 },
        { id: "sk_vectordb", level: 4, years: 2 }
      ],
      projects: [
        { id: "prj_churn_ml", role: "AI Engineer" },
        { id: "prj_wealth_ai", role: "Azure AI Consultant" }
      ],
      certs: ["cert_azure_ai"]
    },
    {
      id: "emp_vikram",
      type: "Employee",
      label: "Vikramaditya Rao",
      role: "Telecom Graph & AIOps Lead",
      grade: "Lead",
      location: "Bengaluru",
      availabilityDate: "2027-01-10",
      utilization: 85,
      experienceYears: 10,
      bio: "Built 5G root-cause knowledge graphs using Neo4j, Kafka, and Python AIOps pipelines.",
      skills: [
        { id: "sk_neo4j", level: 5, years: 5 },
        { id: "sk_cypher", level: 5, years: 5 },
        { id: "sk_kafka", level: 4, years: 5 },
        { id: "sk_python", level: 4, years: 7 },
        { id: "sk_k8s", level: 4, years: 4 },
        { id: "sk_mlops", level: 4, years: 3 }
      ],
      projects: [
        { id: "prj_5g_rca", role: "AIOps Graph Lead" },
        { id: "prj_churn_ml", role: "Streaming Architect" }
      ],
      certs: ["cert_neo4j", "cert_cka"]
    },
    {
      id: "emp_lucas",
      type: "Employee",
      label: "Lucas Meyer",
      role: "Senior Platform & DevOps Engineer",
      grade: "Senior",
      location: "Toronto",
      availabilityDate: "2026-12-18",
      utilization: 40,
      experienceYears: 7,
      bio: "Infrastructure-as-code, Terraform, EKS/AKS, and MLOps platform automation.",
      skills: [
        { id: "sk_terraform", level: 5, years: 5 },
        { id: "sk_k8s", level: 5, years: 5 },
        { id: "sk_aws", level: 5, years: 6 },
        { id: "sk_mlops", level: 4, years: 3 },
        { id: "sk_python", level: 3, years: 4 },
        { id: "sk_azure", level: 4, years: 3 }
      ],
      projects: [
        { id: "prj_iot_maint", role: "Cloud Infra Lead" },
        { id: "prj_omni_rec", role: "DevOps Engineer" }
      ],
      certs: ["cert_aws_sa", "cert_cka"]
    },
    {
      id: "emp_nisha",
      type: "Employee",
      label: "Nisha Deshmukh",
      role: "Data Platform Architect",
      grade: "Principal",
      location: "Pune",
      availabilityDate: "2027-01-25",
      utilization: 100,
      experienceYears: 13,
      bio: "Snowflake, Spark, and Enterprise Data Mesh architect across Manufacturing and Retail.",
      skills: [
        { id: "sk_snowflake", level: 5, years: 6 },
        { id: "sk_spark", level: 5, years: 7 },
        { id: "sk_databricks", level: 4, years: 4 },
        { id: "sk_sql", level: 5, years: 10 },
        { id: "sk_sysdesign", level: 5, years: 8 },
        { id: "sk_aws", level: 4, years: 5 }
      ],
      projects: [
        { id: "prj_erp_mesh", role: "Chief Data Architect" },
        { id: "prj_supply_twin", role: "Data Lead" }
      ],
      certs: ["cert_databricks", "cert_togaf"]
    },
    {
      id: "emp_omar",
      type: "Employee",
      label: "Omar Farooq",
      role: "Senior Frontend & DataViz Engineer",
      grade: "Senior",
      location: "Toronto",
      availabilityDate: "2026-12-14",
      utilization: 0,
      experienceYears: 6,
      bio: "Bench-available React/TypeScript engineer experienced in interactive graph UIs & search UX.",
      skills: [
        { id: "sk_react", level: 5, years: 5 },
        { id: "sk_ts", level: 5, years: 5 },
        { id: "sk_node", level: 4, years: 4 },
        { id: "sk_python", level: 3, years: 3 },
        { id: "sk_aws", level: 3, years: 3 }
      ],
      projects: [
        { id: "prj_omni_rec", role: "Senior UI Engineer" },
        { id: "prj_supply_twin", role: "Visualization Dev" }
      ],
      certs: []
    },
    {
      id: "emp_kavya",
      type: "Employee",
      label: "Kavya Iyer",
      role: "GenAI & NLP Consultant",
      grade: "Mid-Senior",
      location: "Hyderabad",
      availabilityDate: "2026-12-26",
      utilization: 70,
      experienceYears: 4,
      bio: "Specializes in clinical/regulatory document chunking, GraphRAG prototyping, and PyTorch.",
      skills: [
        { id: "sk_python", level: 4, years: 4 },
        { id: "sk_nlp", level: 4, years: 3 },
        { id: "sk_pytorch", level: 4, years: 3 },
        { id: "sk_langchain", level: 4, years: 2 },
        { id: "sk_vectordb", level: 4, years: 2 },
        { id: "sk_neo4j", level: 3, years: 1 }
      ],
      projects: [{ id: "prj_clinical_rag", role: "NLP Developer" }],
      certs: ["cert_azure_ai"]
    },
    {
      id: "emp_marcus",
      type: "Employee",
      label: "Marcus Vance",
      role: "Enterprise Delivery Manager",
      grade: "Director",
      location: "New York",
      availabilityDate: "2027-01-04",
      utilization: 80,
      experienceYears: 14,
      bio: "TOGAF & PMP certified BFSI delivery leader governing multi-squad GenAI & cloud transformations.",
      skills: [
        { id: "sk_sysdesign", level: 4, years: 8 },
        { id: "sk_genai", level: 3, years: 2 },
        { id: "sk_aws", level: 3, years: 5 },
        { id: "sk_microservices", level: 4, years: 6 }
      ],
      projects: [
        { id: "prj_corebank", role: "Delivery Lead" },
        { id: "prj_aml_kg", role: "Program Manager" }
      ],
      certs: ["cert_pmp", "cert_togaf"]
    },
    {
      id: "emp_siddharth",
      type: "Employee",
      label: "Siddharth Joshi",
      role: "Senior Data & Streaming Engineer",
      grade: "Senior",
      location: "Pune",
      availabilityDate: "2026-12-19",
      utilization: 50,
      experienceYears: 6,
      bio: "Kafka, Spark, and Snowflake pipelines for real-time Telecom & Manufacturing IoT telemetry.",
      skills: [
        { id: "sk_kafka", level: 5, years: 4 },
        { id: "sk_spark", level: 4, years: 4 },
        { id: "sk_python", level: 4, years: 5 },
        { id: "sk_sql", level: 5, years: 6 },
        { id: "sk_snowflake", level: 4, years: 3 },
        { id: "sk_aws", level: 4, years: 4 }
      ],
      projects: [
        { id: "prj_iot_maint", role: "Streaming Engineer" },
        { id: "prj_churn_ml", role: "Data Engineer" }
      ],
      certs: ["cert_databricks"]
    },
    {
      id: "emp_hannah",
      type: "Employee",
      label: "Hannah Brooks",
      role: "GCP & Vertex AI Specialist",
      grade: "Senior",
      location: "New York",
      availabilityDate: "2026-12-14",
      utilization: 0,
      experienceYears: 6,
      bio: "Bench-ready Google Cloud ML Engineer experienced in Retail search & Vertex AI pipelines.",
      skills: [
        { id: "sk_gcp", level: 5, years: 5 },
        { id: "sk_vertex", level: 5, years: 3 },
        { id: "sk_genai", level: 4, years: 2 },
        { id: "sk_python", level: 4, years: 5 },
        { id: "sk_mlops", level: 4, years: 3 },
        { id: "sk_vectordb", level: 4, years: 2 }
      ],
      projects: [{ id: "prj_omni_rec", role: "Vertex AI Engineer" }],
      certs: ["cert_gcp_ml"]
    },
    {
      id: "emp_aditya",
      type: "Employee",
      label: "Aditya Verma",
      role: "Senior Python & Graph Developer",
      grade: "Senior",
      location: "Bengaluru",
      availabilityDate: "2027-01-02",
      utilization: 80,
      experienceYears: 6,
      bio: "Builds FastAPI services, Cypher analytics, and AWS Bedrock agents for financial compliance.",
      skills: [
        { id: "sk_python", level: 5, years: 6 },
        { id: "sk_fastapi", level: 5, years: 4 },
        { id: "sk_cypher", level: 4, years: 3 },
        { id: "sk_neo4j", level: 4, years: 3 },
        { id: "sk_bedrock", level: 4, years: 2 },
        { id: "sk_aws", level: 4, years: 4 }
      ],
      projects: [{ id: "prj_aml_kg", role: "Graph API Developer" }],
      certs: ["cert_neo4j"]
    },
    {
      id: "emp_chloe",
      type: "Employee",
      label: "Chloe Martin",
      role: "Healthcare Data & AI Consultant",
      grade: "Mid-Senior",
      location: "London",
      availabilityDate: "2026-12-23",
      utilization: 60,
      experienceYears: 5,
      bio: "Healthcare data governance, Databricks, SQL, and Azure OpenAI clinical summarization.",
      skills: [
        { id: "sk_sql", level: 5, years: 5 },
        { id: "sk_databricks", level: 4, years: 3 },
        { id: "sk_python", level: 4, years: 4 },
        { id: "sk_azure_openai", level: 4, years: 2 },
        { id: "sk_azure", level: 4, years: 3 }
      ],
      projects: [{ id: "prj_claims_auto", role: "Data Consultant" }],
      certs: ["cert_azure_ai"]
    },
    {
      id: "emp_tariq",
      type: "Employee",
      label: "Tariq Hassan",
      role: "Full-Stack Cloud Engineer",
      grade: "Senior",
      location: "Hyderabad",
      availabilityDate: "2027-01-18",
      utilization: 90,
      experienceYears: 7,
      bio: "Java + React + AWS microservices developer across BFSI and Manufacturing portals.",
      skills: [
        { id: "sk_java", level: 4, years: 6 },
        { id: "sk_spring", level: 4, years: 5 },
        { id: "sk_react", level: 4, years: 4 },
        { id: "sk_ts", level: 4, years: 4 },
        { id: "sk_aws", level: 4, years: 4 },
        { id: "sk_microservices", level: 4, years: 4 }
      ],
      projects: [
        { id: "prj_erp_mesh", role: "Full-Stack Lead" },
        { id: "prj_corebank", role: "Senior Engineer" }
      ],
      certs: ["cert_aws_sa"]
    }
  ],

  DEMANDS: [
    {
      id: "dem_bfsi_kg",
      type: "Demand",
      label: "BFSI GraphRAG Lead Architect",
      client: "Citadel Financial",
      domain: "dom_bfsi",
      minGrade: "Lead",
      location: "Hybrid / Any",
      targetStartDate: "2027-01-08",
      priority: "Critical",
      ownerDmId: "usr_dm_rohan",
      description: "Design an explainable fraud & compliance Knowledge Graph + GenAI Copilot on AWS.",
      requiredSkills: ["sk_kg", "sk_genai", "sk_python", "sk_aws"],
      niceToHaveSkills: ["sk_neo4j", "sk_bedrock", "sk_sysdesign"]
    },
    {
      id: "dem_health_rag",
      type: "Demand",
      label: "Clinical GenAI & LangGraph Pod",
      client: "BioVantage Health",
      domain: "dom_health",
      minGrade: "Senior",
      location: "Remote / India",
      targetStartDate: "2026-12-29",
      priority: "High",
      ownerDmId: "usr_dm_other",
      description: "Build a multi-agent clinical trial retrieval pipeline using LangGraph, FastAPI, and GCP/Vertex AI.",
      requiredSkills: ["sk_langgraph", "sk_python", "sk_fastapi", "sk_rag"],
      niceToHaveSkills: ["sk_gcp", "sk_vertex", "sk_vectordb"]
    },
    {
      id: "dem_retail_ui",
      type: "Demand",
      label: "AI Discovery Portal UI Lead",
      client: "Nordic Retail Group",
      domain: "dom_retail",
      minGrade: "Mid-Senior",
      location: "Remote / Global",
      targetStartDate: "2026-12-22",
      priority: "High",
      ownerDmId: "usr_dm_other",
      description: "Deliver an interactive React + TypeScript search & graph visualization portal with GenAI integration.",
      requiredSkills: ["sk_react", "sk_ts", "sk_genai"],
      niceToHaveSkills: ["sk_node", "sk_fastapi", "sk_langchain"]
    },
    {
      id: "dem_bfsi_data",
      type: "Demand",
      label: "Azure OpenAI & Lakehouse Lead",
      client: "Sterling Wealth",
      domain: "dom_bfsi",
      minGrade: "Lead",
      location: "Bengaluru / Hybrid",
      targetStartDate: "2026-12-20",
      priority: "Critical",
      ownerDmId: "usr_dm_rohan",
      description: "Unify wealth advisory data in Databricks and expose governed Azure OpenAI copilot workflows.",
      requiredSkills: ["sk_databricks", "sk_azure", "sk_azure_openai", "sk_python"],
      niceToHaveSkills: ["sk_spark", "sk_mlops", "sk_sql"]
    },
    {
      id: "dem_telecom_aiops",
      type: "Demand",
      label: "5G AIOps Graph & Streaming Architect",
      client: "EuroTel Networks",
      domain: "dom_telecom",
      minGrade: "Senior",
      location: "London / Remote",
      targetStartDate: "2027-01-15",
      priority: "Medium",
      ownerDmId: "usr_dm_other",
      description: "Correlate live Kafka network telemetry into a Neo4j root-cause topology graph.",
      requiredSkills: ["sk_neo4j", "sk_kafka", "sk_python", "sk_k8s"],
      niceToHaveSkills: ["sk_cypher", "sk_mlops"]
    }
  ]
};
