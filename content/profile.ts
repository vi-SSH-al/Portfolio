/**
 * Single source of truth. The page renders this file, and lib/knowledge.ts turns
 * the same file into the assistant's knowledge, so the two cannot disagree.
 * Only add things that are true: the assistant will repeat them to recruiters.
 */

/**
 * What runs in a step. "model" = AI; "data" = a store or lookup; "guard" = a permission or trust check;
 * "platform" = a feature the product already had; "step" = ordinary code; "end" = a person or outcome.
 */
export type NodeKind = "model" | "data" | "guard" | "platform" | "step" | "end";
export type FlowNode = { label: string; note?: string; kind: NodeKind; detail?: string };
/**
 * Each stage runs after the previous one. Nodes in a plain list work together; with `oneOf`, only one of them runs.
 * A `boundary` governs everything in its lanes: nothing inside runs before its check.
 */
export type Stage = FlowNode[] | { oneOf: FlowNode[] } | { boundary: FlowNode; lanes: FlowNode[][] };
export type Flow = Stage[];

export type WorkItem = {
  id: string;
  title: string;
  /** Where it was released: pilot, shipped, internal, retired. Never imply more than is true. */
  status?: string;
  /** Must make sense on its own to someone who doesn't code. */
  about: string;
  problem: string;
  built: string;
  owned: string;
  /** What owning it meant, step by step. */
  ownership?: { title: string; detail: string }[];
  /** Engineering decisions worth talking about in an interview. */
  decisions: { title: string; why: string }[];
  result: string;
  /** The strongest outcome or technical distinction, visible without opening the item. */
  headline: string;
  stack: string[];
  flow: Flow;
  question: string;
};

export type Project = {
  id: string;
  title: string;
  about: string;
  choice: string;
  stack: string[];
  flow: Flow;
  code?: string;
  question: string;
  /** Shown first, full width, with its architecture open. */
  featured?: boolean;
};

export const person = {
  name: "Vishal Mourya",
  title: "AI software engineer",
  jobTitle: "Full Stack Developer",
  company: "Almashines Technologies",
  since: "January 2025",
  experience: "About 2 years",
  location: "Ahmedabad, India",
  email: "vishalmourya229@gmail.com",
  github: "https://github.com/vi-SSH-al",
  linkedin: "https://www.linkedin.com/in/mourya-vishal",
  leetcode: "https://leetcode.com/vishal_818/",
  resume: "/Vishal_Mourya_Resume.pdf",
  headline: "I build and ship AI systems inside real SaaS products.",
  intro:
    "Agents, search and AI workflows, taken from first idea to production, with full-stack engineering behind them. Most recently: an agentic AI layer, built from scratch, piloted with 20 colleges and now live.",
  /** What HR asks first. Shown in Contact and used by the assistant. */
  practical: [
    { label: "Notice period", value: "30 days, negotiable" },
    { label: "Relocation", value: "Open to anywhere in India" },
    { label: "Ways of working", value: "Remote, hybrid or on-site" },
    { label: "Work authorisation", value: "Can work anywhere in India" },
  ],
  mainTools: ["AI agents", "Semantic search", "Python", "FastAPI", "Elasticsearch", "PostgreSQL", "React", "AWS"],
};

/** Offered next to the assistant, near the end of the page. Each kind of visitor gets one good first question; "compare" opens the job-description box. */
export const firstQuestions = [
  { who: "Hiring?", label: "See how I match your job description", compare: true },
  { who: "In product?", label: "What did I take from idea to launch?", ask: "What did Vishal take from first idea to launch, and what came of it?" },
  { who: "An engineer?", label: "How do my AI agents respect permissions?", ask: "How do the AI agents Vishal built respect user permissions?" },
];

/** used: "work" and "project" need a `where`; "also" means familiar, not shown on this page. */
export type Skill = { name: string; used: "work" | "project" | "also"; where?: string };
const work_ = (where: string, ...names: string[]): Skill[] => names.map((name) => ({ name, used: "work", where }));
const project = (where: string, ...names: string[]): Skill[] => names.map((name) => ({ name, used: "project", where }));
const also = (...names: string[]): Skill[] => names.map((name) => ({ name, used: "also" }));

export const skills: { group: string; items: Skill[] }[] = [
  {
    group: "AI engineering",
    items: [
      ...work_("Almashines, in the agentic AI layer", "AI agents", "LLM tool calling"),
      ...work_("Almashines, in alumni search", "Semantic and hybrid search", "Model fine-tuning"),
      ...work_("Almashines, in job-referral matching", "Reranking"),
      ...work_("Almashines, in conversation intelligence (Whisper and pyannote)", "Speech processing"),
      ...project("Second Brain and Research Assistant", "RAG", "LangGraph"),
      ...project("Second Brain (RAGAs, LangSmith) and Research Assistant (Langfuse)", "LLM evaluation and tracing"),
      ...also("LangChain", "Hugging Face", "PyTorch", "MCP"),
    ],
  },
  {
    group: "Languages",
    items: [
      ...work_("Almashines, for AI services and search", "Python"),
      ...work_("Almashines, and most personal projects", "TypeScript", "JavaScript"),
      ...work_("Almashines, on the main platform", "PHP"),
      ...also("SQL", "Java", "C/C++"),
    ],
  },
  {
    group: "Backend",
    items: [
      ...work_("Almashines, for AI microservices", "FastAPI"),
      ...work_("Almashines", "Flask"),
      ...work_("Almashines, on the main platform", "CodeIgniter"),
      ...work_("LinuxSocials and Almashines", "REST APIs"),
      ...project("Study Aura and ZenPay", "Node.js"),
    ],
  },
  {
    group: "Frontend",
    items: [
      ...work_("Almashines, and the AutoInfra dashboard", "React"),
      ...work_("Almashines", "Angular"),
      ...project("Second Brain, DevQubes, ZenPay and this website", "Next.js"),
    ],
  },
  {
    group: "Data",
    items: [
      ...work_("Almashines, in alumni search", "Elasticsearch"),
      ...work_("Almashines (conversation intelligence), LinuxSocials and several projects", "PostgreSQL"),
      ...work_("Almashines, and Study Aura", "MongoDB"),
      ...project("Research Assistant", "OpenSearch", "Redis"),
      ...project("AutoInfra", "DynamoDB"),
    ],
  },
  {
    group: "Cloud and tools",
    items: [
      ...work_("Almashines (Lightsail), and AutoInfra (EC2, S3, VPC)", "AWS"),
      ...work_("Almashines", "Docker", "Linux", "Git"),
      ...also("Terraform"),
    ],
  },
];

export const capabilities = [
  { title: "Agentic AI systems", about: "Software that understands a request and carries it out.", proof: ["agents", "second-brain"] },
  { title: "Search and matching", about: "Finding the right person or document, even when the words differ.", proof: ["search", "matching", "arxiv-rag"] },
  { title: "Backend and AI pipelines", about: "The services, data and security behind a product.", proof: ["conversations", "agreements", "matching"] },
  { title: "Full-stack products", about: "Web apps, from the database to the screen.", proof: ["autoinfra", "second-brain", "website"] },
];

export const company =
  "Building and evolving an alumni-management SaaS platform that serves more than 2,000 communities worldwide, with a focus on AI-powered discovery, intelligent workflows and product engineering.";

/** The first item is the flagship and gets its own showcase. The rest appear in the list below it, in this order. */
export const work: WorkItem[] = [
  {
    id: "agents",
    title: "Agentic AI layer for a SaaS platform",
    status: "Live",
    about: "I built a system of AI agents that lets college staff ask for what they need in plain language, then does the work across the platform.",
    problem: "Finding alumni, building reports and running workflows meant moving between modules and doing each step by hand. Staff had to know how the platform was organised to get anything done.",
    built: "A layer of cooperating agents on top of the existing product. It works out what someone wants, uses the platform’s own features to do it, and can suggest or notify as well as answer.",
    owned: "The whole path from first idea to launch, working with product managers, designers and other engineers.",
    ownership: [
      { title: "Identified the use cases", detail: "Found where alumni teams lose time, and which of those problems agents could solve." },
      { title: "Decided what agents can do", detail: "Chose which platform capabilities to expose, and which to leave out." },
      { title: "Designed the orchestration", detail: "Worked out how requests are routed and how several agents cooperate on one task." },
      { title: "Built the tool interactions", detail: "Implemented the tools that let agents use real platform features." },
      { title: "Integrated it into the platform", detail: "Connected new Python services to an established, multi-tenant SaaS product." },
      { title: "Made execution permission-aware", detail: "Put the same access rules people have around everything an agent reads or does." },
      { title: "Took it through pilot to launch", detail: "Released it to 20 colleges, improved it from their feedback, and took it live." },
    ],
    decisions: [
      { title: "Act, not only answer", why: "A standalone chatbot could only describe what to do. Tool calling lets the agents use real platform features, so one request can complete several related actions." },
      { title: "Permissions as a boundary, not a step", why: "Many organisations and roles share the platform. Both data retrieval and tool execution sit inside one permission-aware boundary, so an agent can never reach something the person asking couldn’t open themselves." },
      { title: "Structured retrieval first", why: "The platform’s data is already structured, so agents reach it through tools and structured queries. Vector retrieval was deferred, so this is not a RAG system." },
      { title: "Kept the pilot focused", why: "Pilot colleges mostly asked for interface changes, and for more modules to be included. I left the extra modules out on purpose." },
      { title: "Extend, don’t rewrite", why: "The agents run in Python and FastAPI and connect to the established product, which keeps doing what it already does." },
    ],
    result: "Piloted with 20 college clients, improved from their feedback, and now live across clients.",
    headline: "Built from scratch, piloted with 20 colleges, now live",
    stack: ["Python", "FastAPI", "Multi-agent architecture", "LLM tool calling", "Structured retrieval"],
    flow: [
      [{ label: "Request", kind: "end", detail: "Someone types what they want, such as “Find alumni working in design and prepare a report.” They don’t need to know which module does it." }],
      [{ label: "Intent routing", kind: "model", detail: "Interprets the request and sends it to the agents and capabilities that can handle it." }],
      [{ label: "Agent orchestration", kind: "model", detail: "Coordinates several agents, so a request becomes a series of related actions instead of a single chat reply." }],
      {
        boundary: { label: "Permission-aware execution", note: "checked before every read and every action", kind: "guard", detail: "The access rules of the person who asked govern everything inside this boundary. The check comes before protected data is read and before an action runs, so asking in plain language can’t get around it." },
        lanes: [
          [
            { label: "Structured retrieval", kind: "data", detail: "An agent asks for the data it needs through structured access. Vector retrieval was deferred, so this is not RAG." },
            { label: "Platform data", kind: "platform", detail: "Existing platform data, limited to what this person is allowed to see." },
          ],
          [
            { label: "Tool calling", kind: "model", detail: "An agent picks the platform feature it needs and calls it as a tool, instead of explaining how to do it by hand." },
            { label: "Platform actions", kind: "platform", detail: "Existing alumni, reporting and workflow features do the work, limited to what this person is allowed to do." },
          ],
        ],
      },
      [{ label: "Results, reports, notifications", kind: "end", detail: "The person gets the outcome: the people they were looking for, a report, or a notification." }],
    ],
    question: "How does the agentic AI layer at Almashines work?",
  },
  {
    id: "search",
    title: "Semantic alumni search",
    status: "Replaced by the agentic AI layer",
    about: "Search that understands roles, industries and experience, so it finds the right people even when their profile uses different words.",
    problem: "Keyword search misses relevant people whenever the wording differs.",
    built: "A search pipeline that cleans profile text, represents its meaning with a customised embedding model, and combines meaning with exact keywords.",
    owned: "The data-standardisation pipeline, fine-tuning the embedding model, and hybrid retrieval in Elasticsearch.",
    decisions: [
      { title: "Didn’t accept the first model’s output", why: "The first embedding results were not relevant enough, so I improved the input text and fine-tuned the model instead of shipping it as it was." },
      { title: "Measured, not guessed", why: "Precision was measured on a custom test set, created with AI and reviewed by people." },
      { title: "Meaning and keywords together", why: "Vector search catches different wording and keyword search catches exact terms. Hybrid retrieval uses both." },
    ],
    result: "60% higher user engagement, tracked in Google Analytics, and 95% measured search precision (the share of results that are relevant). It ran in 10 communities until the agentic AI layer replaced it.",
    headline: "60% higher user engagement",
    stack: ["Python", "Fine-tuned embeddings", "Elasticsearch"],
    flow: [
      [{ label: "Alumni profiles", kind: "end", detail: "Job roles, designations, industries and experience, written in many different ways." }],
      [{ label: "Text standardisation", kind: "step", detail: "Cleans and normalises the text, so the same thing is described in the same way." }],
      [{ label: "Fine-tuned embeddings", kind: "model", detail: "Turns each profile and each search into a representation of its meaning." }],
      [{ label: "Hybrid retrieval", note: "Elasticsearch", kind: "data", detail: "Looks for close meaning and matching keywords." }],
      [{ label: "Relevant alumni", kind: "end", detail: "People who fit the search, including those who describe their work differently." }],
    ],
    question: "Tell me about the semantic alumni search you built.",
  },
  {
    id: "matching",
    title: "AI job-referral matching",
    status: "Shipped",
    about: "A conversational platform that connects alumni looking for a job with alumni who may be able to refer them.",
    problem: "In a large community, finding the right person to ask for a referral is hard to do by hand.",
    built: "A FastAPI microservice with two parts: a state machine that runs the conversation, and a pipeline that narrows a large community to a short list before any LLM is used.",
    owned: "The architecture, the FastAPI service, the matching pipeline, the conversation workflow, and the integration with the existing PHP platform.",
    decisions: [
      { title: "A state machine runs the conversation", why: "A deterministic state machine, defined in YAML, controls which step comes next. The model never decides the workflow, so the conversation stays predictable. That is the main difference from a basic LLM chatbot." },
      { title: "Narrow first, then use the LLM", why: "Comparing every person with every job using an LLM would be wasteful. Keywords and embeddings reduce the pool, so only a bounded shortlist is reranked, in batches." },
      { title: "Calibrated scores", why: "Raw similarity scores are hard to interpret. A piecewise calibration step makes them comparable before the LLM verifies and reranks the shortlist." },
    ],
    result: "Built from zero to a shipped conversational referral platform, using staged candidate filtering and bounded AI reranking.",
    headline: "Built from zero to shipped, with bounded AI reranking",
    stack: ["Python", "FastAPI", "Embeddings", "LLM reranking", "YAML state machine", "PHP CodeIgniter"],
    flow: [
      [{ label: "Conversation", note: "YAML state machine", kind: "step", detail: "Collects what the job seeker needs. The state machine decides each next step, not the model." }],
      [{ label: "Keyword filter", kind: "step", detail: "Quickly removes people who are clearly not relevant." }],
      [{ label: "Embedding similarity", kind: "model", detail: "Finds the closest profiles by meaning." }],
      [{ label: "Calibrated shortlist", note: "limited size", kind: "step", detail: "Adjusts the scores so they can be compared, and keeps a limited number of people." }],
      [{ label: "Verify and rerank", note: "LLM, in batches", kind: "model", detail: "Checks only the shortlist and puts the best matches first." }],
      [{ label: "Likely referrers", kind: "end", detail: "Alumni who may be able to help." }],
    ],
    question: "How does the job-referral matching pipeline work?",
  },
  {
    id: "conversations",
    title: "Conversation intelligence for sales teams",
    status: "Internal tool",
    about: "Turns recorded customer meetings into summaries, follow-ups and CRM updates for Sales and Customer Success.",
    problem: "Writing up meetings and updating the CRM takes a lot of effort, and action items get lost between conversations.",
    built: "A pipeline that starts in a Chrome extension on Google Meet and ends in the CRM, with transcription, speaker labels and summaries in between.",
    owned: "The architecture of the platform, from meeting capture through to CRM enrichment and analytics.",
    decisions: [
      { title: "Process meetings in the background", why: "Audio is saved in chunks and a separate cloud worker picks it up, so transcription doesn’t have to happen during the meeting." },
      { title: "Know who said what", why: "Speaker diarisation runs alongside transcription, so summaries can tell the customer’s requests from the team’s promises." },
      { title: "Add CRM context before summarising", why: "The summariser gets the transcript and the relevant customer record, so its output is useful for follow-up." },
    ],
    result: "A recorded meeting becomes a summary, follow-ups and CRM updates, with up to 70% less manual follow-up.",
    headline: "From Google Meet to the CRM, automatically",
    stack: ["Chrome extension", "Python", "PostgreSQL (NeonDB)", "Whisper", "pyannote", "LLM summarisation"],
    flow: [
      [{ label: "Google Meet", note: "Chrome extension", kind: "end", detail: "The extension detects a meeting and records only with permission." }],
      [{ label: "Audio chunks", note: "PostgreSQL (NeonDB)", kind: "data", detail: "Audio is split into chunks and stored." }],
      [{ label: "Cloud worker", note: "Python poller", kind: "step", detail: "Checks for new recordings and processes them in the background." }],
      [
        { label: "Transcription", note: "Whisper", kind: "model", detail: "Turns speech into text." },
        { label: "Speaker labels", note: "pyannote", kind: "model", detail: "Works out who is speaking." },
      ],
      [{ label: "Summary", note: "LLM with CRM context", kind: "model", detail: "Writes the summary and extracts the important details." }],
      [{ label: "CRM, follow-ups, analytics", kind: "end", detail: "Results support customer records, next steps and performance analytics." }],
    ],
    question: "How does the conversation intelligence pipeline work?",
  },
  {
    id: "agreements",
    title: "Secure agreement service",
    status: "Deployed",
    about: "A dedicated service for client agreements that removed most of the wait from onboarding.",
    problem: "The agreement process made client onboarding take about two weeks.",
    built: "One secure, reusable service that several products can connect to.",
    owned: "Designed and deployed the service.",
    decisions: [
      { title: "One reusable service", why: "Products integrate with the same service, so the agreement process is built once." },
      { title: "Two checks before any work", why: "Each request carries an encrypted token (JWE) that the service validates, and role-based access then controls who can do what." },
    ],
    result: "Client onboarding went from about 2 weeks to under 48 hours.",
    headline: "Onboarding: 2 weeks to under 48 hours",
    stack: ["Microservice", "JWE", "Role-based access control"],
    flow: [
      [{ label: "Product request", kind: "end", detail: "A product asks the service to handle an agreement." }],
      [{ label: "Token validation", note: "JWE", kind: "guard", detail: "Validates the encrypted token that comes with the request." }],
      [{ label: "Role-based access", kind: "guard", detail: "Confirms that this person may do this." }],
      [{ label: "Agreement service", kind: "step", detail: "Runs the agreement process for the product that asked." }],
      [{ label: "Client onboarded", kind: "end", detail: "In under 48 hours instead of about two weeks." }],
    ],
    question: "What was the secure agreement service for?",
  },
  {
    id: "analytics",
    title: "AI institutional insights",
    status: "Live",
    about: "Dashboard features that explain what is happening in an alumni community, instead of only showing the numbers.",
    problem: "Institutions had engagement, placement and activity data, but had to interpret it by hand.",
    built: "Insight generation that reads three kinds of community data and puts the findings inside the dashboards administrators already use.",
    owned: "Implemented the AI-assisted analytics features for the dashboards.",
    decisions: [
      { title: "Insights where people already look", why: "They appear in the existing dashboards, so administrators don’t need another tool." },
    ],
    result: "Administrators get automatic insights on engagement, placements and community activity.",
    headline: "Live in client dashboards",
    stack: [],
    flow: [
      [
        { label: "Engagement", kind: "data", detail: "How alumni interact with the community." },
        { label: "Placements", kind: "data", detail: "Where alumni get placed." },
        { label: "Activity", kind: "data", detail: "What is happening in the community." },
      ],
      [{ label: "Insight generation", kind: "model", detail: "Turns the data into short, readable insights." }],
      [{ label: "Existing dashboards", kind: "platform", detail: "Shows the insights next to the numbers." }],
      [{ label: "Administrators", kind: "end", detail: "See the patterns without analysing the data by hand." }],
    ],
    question: "What do the AI insights for institutions do?",
  },
];

export const alsoAtWork = [
  "Extended the established PHP and Angular product with new Python services, without a rewrite.",
  "Added bulk-upload APIs alongside the Excel uploads, and made interrupted uploads easier to trace.",
  "Investigated production issues and improved existing modules.",
  "Worked with product managers, designers, QA and DevOps, and coordinated work with interns.",
];

export const almashines = { role: "Full Stack Developer", dates: "January 2025 to present", stack: "Python, FastAPI, Flask, PHP CodeIgniter, Angular, React, JavaScript, TypeScript, Elasticsearch, PostgreSQL, MongoDB, Docker, AWS Lightsail" };

export const internship = {
  company: "LinuxSocials",
  role: "Software Developer Intern",
  dates: "May to July 2024",
  about:
    "Built REST APIs and backend services for the interactive learning modules of an online education platform, and improved database performance as user traffic grew.",
  headline: "Backend services for an online education platform",
  stack: ["REST APIs", "Prisma", "PostgreSQL"],
};

export const projects: Project[] = [
  {
    id: "autoinfra",
    featured: true,
    title: "AutoInfra",
    about: "Sets up cloud servers, storage and networking on AWS from a plain-language request, with a live dashboard of progress.",
    choice: "The LLM decides what is needed, but only custom tools touch AWS. Every job is tracked, and a failed step triggers a rollback.",
    stack: ["Python", "FastAPI", "LangChain", "Groq", "AWS", "DynamoDB", "React"],
    flow: [
      [{ label: "Request", note: "plain language", kind: "end" }],
      [{ label: "Orchestration", note: "FastAPI", kind: "step" }],
      [{ label: "LLM reasoning", note: "Groq, LangChain", kind: "model" }],
      [{ label: "Custom tools", note: "boto3, rollback on failure", kind: "step" }],
      [
        { label: "AWS resources", note: "EC2, S3, VPC, security groups", kind: "end" },
        { label: "Job tracking", note: "DynamoDB", kind: "data" },
      ],
      [{ label: "Live dashboard", note: "React", kind: "end" }],
    ],
    question: "What happens in AutoInfra when a step fails?",
  },
  {
    id: "second-brain",
    title: "Second Brain",
    about: "A personal AI assistant for your messages, calendar, bookmarks, tasks and Google Workspace. Ask one question instead of searching six apps.",
    choice: "Each question is routed to saved data, a live tool or a direct answer. Sensitive actions wait for a person to approve them. Evaluated with RAGAs and traced with LangSmith.",
    stack: ["Python", "LangGraph", "Gemini", "PostgreSQL", "pgvector", "FastAPI", "Next.js"],
    flow: [
      [{ label: "Your question", kind: "end" }],
      [{ label: "Query routing", note: "LangGraph", kind: "step" }],
      {
        oneOf: [
          { label: "Hybrid retrieval", note: "BM25 + vectors, reranked", kind: "data" },
          { label: "Live tools", note: "a person approves sensitive actions", kind: "step" },
          { label: "Direct LLM response", kind: "model" },
        ],
      },
      [{ label: "Answer", kind: "end" }],
    ],
    question: "How does Second Brain route a question?",
  },
  {
    id: "arxiv-rag",
    title: "Research Assistant",
    about: "Collects new research papers from arXiv automatically and answers questions about them.",
    choice: "An agent rewrites the question, grades each document for relevance and declines questions outside its field. Keyword and semantic results are merged with reciprocal rank fusion.",
    stack: ["Python", "FastAPI", "Airflow", "OpenSearch", "PostgreSQL", "LangGraph", "Ollama", "Redis", "Langfuse"],
    flow: [
      [{ label: "arXiv papers", kind: "end" }],
      [{ label: "Ingestion", note: "Airflow, Docling", kind: "step" }],
      [{ label: "OpenSearch", note: "BM25 + semantic, RRF", kind: "data" }],
      [{ label: "LangGraph agent", note: "rewrite, grade, guard", kind: "model" }],
      [{ label: "Streamed answer", kind: "end" }],
    ],
    question: "How does the Research Assistant decide which papers are relevant?",
  },
  {
    id: "website",
    title: "This website’s AI assistant",
    about: "Answers questions about me, links answers to their source on this page, and compares my profile with a job description.",
    choice: "No vector database. My whole profile fits in one prompt, so retrieval would only add a way to miss something. If the main model fails, a second one answers, then a keyword search. 18 behaviour tests cover things like invented facts and prompt injection.",
    stack: ["Next.js", "TypeScript", "Gemini"],
    flow: [
      [{ label: "Your question", kind: "end" }],
      [{ label: "Checks", note: "size, origin, rate limit", kind: "step" }],
      {
        oneOf: [
          { label: "Gemini", note: "full profile in context", kind: "model" },
          { label: "Keyword lookup", note: "if Gemini is down", kind: "step" },
        ],
      },
      [{ label: "Source filter", note: "unknown sources dropped", kind: "step" }],
      [{ label: "Answer with sources", kind: "end" }],
    ],
    // Add once this version is pushed: code: "https://github.com/vi-SSH-al/Portfolio",
    question: "How does this website's assistant work?",
  },
];

export const earlier = [
  { name: "ZenPay", about: "Payments app with a separate webhook server", stack: "Next.js, Express, Prisma, PostgreSQL", href: "https://github.com/vi-SSH-al/ZenPay" },
  { name: "Study Aura", about: "Online course platform for students and instructors", stack: "MongoDB, Express, React, Node.js", href: "https://github.com/vi-SSH-al/Study-Aura" },
  { name: "DevQubes", about: "Community Q&A for programming questions", stack: "Next.js, TypeScript", href: "https://github.com/vi-SSH-al/DevQubes" },
  { name: "LinkCraft AI", about: "Writes and publishes LinkedIn posts", stack: "Python, OpenAI", href: "https://github.com/vi-SSH-al/LinkCraft-AI" },
  { name: "CodeQuik", about: "Live HTML, CSS and JavaScript editor in the browser", stack: "TypeScript", href: "https://github.com/vi-SSH-al/CodeQuik" },
];

export const education = {
  school: "Pandit Deendayal Energy University, Gandhinagar",
  degree: "B.Tech in Computer Engineering",
  dates: "2021 to 2025",
  grade: "CGPA 9.06",
};

export const certifications = [
  {
    name: "Generative AI Professional",
    issuer: "Oracle Cloud Infrastructure, 2025",
    href: "https://catalog-education.oracle.com/ords/certview/sharebadge?id=BFC1319BD4C09B35BDCE9AFEADF11A858F8BEFA8A9E8F98EF3382E862228643B",
  },
  {
    name: "Data Science Professional",
    issuer: "Oracle Cloud Infrastructure, 2025",
    href: "https://catalog-education.oracle.com/ords/certview/sharebadge?id=DDCB1D091122F03120076CD81974FC07289878A3345FECCCA527CD2513B29555",
  },
];

export const about = [
  "I start with the problem and the people who have it, then work out whether software, automation or AI is the right answer.",
  "Then I stay with it through design, build, release and feedback. Most of my work adds AI to a product that already has customers, so it has to fit what is there and be worth using.",
];

/**
 * Facts only the assistant uses. This is the place to add answers to questions recruiters keep asking.
 * Anything not written here gets "I don't have that, please email Vishal".
 */
export const assistantFacts: string[] = [
  "Code for the work at Almashines belongs to the company and is not public.",
  "Second Brain, Research Assistant and AutoInfra have no public code yet. Vishal can be asked for a walkthrough by email.",
  "User engagement is measured in Google Analytics and reviewed monthly and quarterly. Search precision was measured on a custom dataset created with AI and reviewed by people; the dataset size and baseline are not recorded here.",
  "Vishal joined Almashines in January 2025 as an intern and moved to a full-time position after six months through a pre-placement offer. Mention this only when asked about internships, contract type or full-time dates.",
  "The 2,000+ communities are the reach of the whole Almashines platform. The agentic AI layer was piloted with 20 college clients and is now live across various clients, but not for some of the least active ones, so not every community has it. The exact number of live clients is not recorded here. The semantic search ran in 10 communities and was later shut down because the agentic AI layer is a more capable replacement.",
  "The résumé also lists these, which the page leaves out to stay short: CrewAI, AutoGen, OpenAI SDK, TensorFlow, Keras, scikit-learn, Pinecone, MySQL, Prisma, Express, Tailwind CSS, Postman.",
  "Vishal did not build the whole Almashines platform alone. Vishal's part is given for each piece of work.",
  "The résumé mentions 90% for job-referral matching. It comes from an implementation detail, evaluating 10 profiles in one model call, and is not a measured improvement in hiring, cost or accuracy. Do not offer it as a result. No hiring or placement results are recorded here.",
  "Not recorded here: whether the agentic AI layer uses an agent framework, which language models it uses, how failures are handled, and how the agreement service identifies the calling product.",
  "How the reduction in manual follow-up (up to 70%) was measured is not recorded here.",
  "The AI insights for institutions are live across various clients, except some of the least active ones.",
  "Team sizes, pilot usage numbers and salary expectations are not recorded here.",
];
