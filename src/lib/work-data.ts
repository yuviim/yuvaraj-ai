// Shared data for the Work page (enterprise delivery + independent builds).

export interface Project {
  title: string;
  category: string;
  description: string;
  impact: string;
  metrics: { label: string; value: string }[];
  stack: string[];
  diagram: string;
  diagramAlt: string;
}

export const enterpriseProjects: Project[] = [
  {
    title: "Vendor Intelligence Automation",
    category: "Enterprise AI",
    description:
      "RAG-based intelligent chatbot with multi-layer architecture: SharePoint ingestion, vector embedding, graph retrieval engine with intelligent router for hybrid query handling (structured + semantic search). Event-driven automation via Power Automate for multi-channel communications.",
    impact: "Scaled to enterprise deployment, transforming how leadership accesses vendor intelligence across the organisation.",
    metrics: [
      { label: "Annual savings", value: "$3M+" },
      { label: "Decision speed", value: "+85%" },
    ],
    stack: ["Python", "Azure", "React", "LangChain", "LangGraph", "OpenAI", "Power Automate"],
    diagram: "/images/projects/vendor-intelligence.png",
    diagramAlt: "Vendor Intelligence Automation — Knowledge Bot architecture flow",
  },
  {
    title: "Document Intelligence Platform",
    category: "Enterprise AI",
    description:
      "Secure enterprise document intelligence chatbot built on Google Cloud. Multi-tenant architecture with knowledge graph (Neo4j) for relationship mapping across document corpus. Improved onboarding speed and compliance across geographies.",
    impact: "Freed up manual operations teams, saving significant FTE effort and accelerating regulatory onboarding.",
    metrics: [
      { label: "Onboarding time", value: "-60%" },
      { label: "FTE savings", value: "Significant" },
    ],
    stack: ["Python", "LangChain", "OpenAI", "Document AI", "Vertex AI", "Neo4j", "React"],
    diagram: "/images/projects/document-intelligence.png",
    diagramAlt: "Document Intelligence Platform — Google Cloud architecture",
  },
  {
    title: "Invoice Intelligence Platform",
    category: "Finance Automation",
    description:
      "Multi-cloud invoice extraction pipeline: secure authentication via Workload Identity Federation + Graph API, Document AI processing with business rules engine, automated synchronisation to BigQuery. Replaced a fully manual process that took days per cycle.",
    impact: "Cycle time compressed from days to hours with dramatically improved extraction accuracy.",
    metrics: [
      { label: "Accuracy improvement", value: "+40%" },
      { label: "Manual effort reduction", value: "-70%" },
      { label: "Annual savings", value: "$1.5M" },
    ],
    stack: ["Python", "GCP", "React", "Gemini Flash", "Document AI", "BigQuery", "SQL", "Cloud Logging"],
    diagram: "/images/projects/invoice-intelligence.png",
    diagramAlt: "Invoice Intelligence Platform — SharePoint to GCP multi-cloud architecture",
  },
  {
    title: "GenAI Rule Platform — US Healthcare",
    category: "Healthcare",
    description:
      "GenAI-powered Rule Engine automating policy logic creation and medical reviews. Used FlanT5 for text understanding, AWS Textract for document parsing, and a custom rule engine that translates natural language policies into executable business rules.",
    impact: "Transformed a process that took clinical teams weeks into an automated pipeline completing in hours.",
    metrics: [
      { label: "Cycle time reduction", value: "-90%" },
      { label: "Efficiency improvement", value: "+70%" },
    ],
    stack: ["AWS", "React", "FlanT5 Model", "Textract", "SQL", "Python"],
    diagram: "/images/projects/genai-rule-platform.png",
    diagramAlt: "GenAI Rule Platform — AWS healthcare automation architecture",
  },
  {
    title: "Recommendation Engine — Fintech SaaS",
    category: "Fintech SaaS",
    description:
      "Enterprise SaaS Recommendation Engine for banking clients. Managed end-to-end delivery: API design, data governance, model orchestration with decision trees and collaborative filtering, and deployment patterns across 7+ banking implementations.",
    impact: "Drove measurable revenue uplift and retention improvement across banking client portfolio.",
    metrics: [
      { label: "Revenue generated", value: "AED 4M+" },
      { label: "Client retention", value: "+20%" },
    ],
    stack: ["Python", "AWS", "Decision Tree", "Collaborative Filtering", "React", "Power BI"],
    diagram: "/images/projects/recommendation-engine.png",
    diagramAlt: "Recommendation Engine — Fintech SaaS platform architecture",
  },
  {
    title: "ML Lending Platform — B2C Fintech",
    category: "B2C Fintech",
    description:
      "ML-powered underwriting platform using decision trees, gradient boosting, and logistic regression. Managed 60+ person cross-functional team across engineering, data science, and operations. Built model monitoring, A/B testing framework, and continuous improvement pipelines.",
    impact: "Directly reduced financial risk while improving product stability and user adoption.",
    metrics: [
      { label: "Default rate reduction", value: "-20%" },
      { label: "Post-launch issues", value: "-35%" },
      { label: "Feature adoption", value: "+25%" },
    ],
    stack: ["Python", "Scikit-Learn", "Gradient Boost", "Logistic Regression", "React", "SQL"],
    diagram: "/images/projects/lending-platform.png",
    diagramAlt: "ML-Powered Loan Underwriting Workflow",
  },
];

export interface IndependentProject {
  slug: string;
  eyebrow: string;
  title: string;
  description: string;
  chips: string[];
  accent: string;
  accentBg: string;
}

export const independentProjects: IndependentProject[] = [
  {
    slug: "/nexusiq",
    eyebrow: "Multi-Agent AI Governance",
    title: "NexusIQ",
    description:
      "A working multi-agent AI control plane: Text-to-SQL, RAG, federated query across four engines, role-based governance, and sovereign AI request classification \u2014 running end to end.",
    chips: ["AI \u2192 SQL", "RAG", "Federation", "Governance", "Sovereign AI"],
    accent: "#7C3AED",
    accentBg: "#EDE9FE",
  },
  {
    slug: "/nexusretail",
    eyebrow: "End-to-End AWS Build",
    title: "NexusRetail",
    description:
      "A multi-tenant retail and inventory platform with AI invoice reconciliation, designed, deployed, and operated solo in a real AWS account \u2014 VPC, ECS Fargate, Cognito, Textract, WAF, and full CI/CD.",
    chips: ["VPC & Security", "ECS Fargate", "Textract AI", "WAF", "CI/CD"],
    accent: "#B45F00",
    accentBg: "#FFF7EC",
  },
  {
    slug: "/convoy",
    eyebrow: "Local-First Data Federation",
    title: "Convoy",
    description:
      "A fleet re-optimization demo running entirely on local, no-cloud Exasol Personal \u2014 live MongoDB vehicle federation via Virtual Schema, an in-database re-optimization UDF, and an XGBoost demand model.",
    chips: ["Exasol Personal", "MongoDB Federation", "In-DB UDF", "XGBoost"],
    accent: "#0B7A54",
    accentBg: "#EAFBF3",
  },
];
