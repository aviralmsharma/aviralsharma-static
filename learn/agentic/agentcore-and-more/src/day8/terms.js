/* Day 8 glossary and acronym additions (loaded on every page) */
Object.assign(GLOSS, {
  refarch:{t:'Reference architecture', d:'A published, tested design for a use case (AWS Guidance, an AWS Solution, a sample repo or a blog with code) that names the services, the request flow and the auth on each hop. Start from one and change what your requirements force you to change.', s:'d8s1'},
  ownmodel:{t:'What you own', d:'For a compute choice, the jobs AWS no longer does for you: scaling, routing a user back to their session, isolation between users, session state, inbound auth and patching. AgentCore Runtime owns most of these; ECS, EKS and Lambda leave them to you.', s:'d8s1'},
  supervisor8:{t:'Supervisor with sub-agents (support)', d:'The pattern in the AWS Guidance for Multi-Agent Orchestration: one Strands supervisor agent routes each customer turn to specialist sub-agents (orders, recommendations, personalization, troubleshooting) and writes the answer.', s:'d8s2'},
  deepagents:{t:'LangChain Deep Agents', d:'A LangChain package for long, multi-step agents: a coordinator spawns short-lived subagents that work in isolated context and return concise results. AgentCore supplies the Browser and Code Interpreter microVMs and Runtime hosting.', s:'d8s3'},
  draftpr:{t:'Draft pull request, never merge', d:'The containment rule in the AWS remote coding agent sample: the agent may open or update a draft pull request, a human reviews and merges. The agent has no merge permission.', s:'d8s4'},
  opsagent:{t:'AWS Ops Agent', d:'AWS\'s managed operations agent (formerly AWS DevOps Agent): investigates incidents, reviews code changes for production risk before deploy, runs on-demand SRE tasks and recommends fixes. A product you use, not a framework you build with.', s:'d8s4'},
  s2s:{t:'Speech-to-speech vs cascade', d:'Two voice designs. Speech-to-speech: one model hears and speaks over a bidirectional stream (Nova 2 or 2.5 Sonic with BidiAgent). Cascade: speech-to-text, a text agent, then text-to-speech; slower but any text model works and you can inspect the text.', s:'d8s5'},
  usageplan:{t:'API Gateway usage plan', d:'An Amazon API Gateway setting that gives each API key a request rate, burst and quota. The pool-model SaaS sample uses one plan per tier, so a basic tenant cannot consume a premium tenant\'s capacity.', s:'d8s6'},
  agentplat:{t:'Agent platform (competitive sense)', d:'A vendor\'s managed stack for building, hosting and governing agents: AgentCore on AWS, Gemini Enterprise Agent Platform on Google Cloud, Microsoft Foundry Agent Service, LangSmith Deployment, CrewAI AMP, Databricks Agent Bricks. Compare them on frameworks, models, isolation, identity, governance and where they run.', s:'d8s7'},
  awsmkt:{t:'AWS Marketplace AI Agents and Tools', d:'The AWS Marketplace category (since 2025-07-16) for pre-built agents, agent tools, agent-development solutions and professional services from AWS Partners, bought on the AWS bill. The "buy" and "partner" options in build-buy-partner.', s:'d8s8'},
  designrev:{t:'Agent design review', d:'A checklist pass over an agent design before build or launch: autonomy scope, identity on every hop, deterministic gates, tenancy, data handling, limits and timeouts, evaluations, observability, cost per task and rollback.', s:'d8s9'},
  strictool:{t:'Strict tool use', d:'Setting "strict": true on a tool definition so the tool name and input follow the schema exactly. With JSON outputs (output_config.format) it is one half of Claude structured outputs.', s:'d8s10'},
  schemafail:{t:'schema_enforcement_failed', d:'A Claude stop reason on models later than Claude 5.5 (Opus and Sonnet 5.6): the output never matched the schema. Discard the response, retry once from your code, then send the item to a person. On Amazon Bedrock the same case returns a 400 error.', s:'d8s10'},
  confroute:{t:'Confidence routing', d:'Sending each extracted record down a path by how sure the pipeline is: valid and consistent records go straight through, records that fail business rules are retried, and records that still fail or carry high risk go to a human review queue.', s:'d8s10'},
  costtask:{t:'Cost per completed task', d:'Total cost of a period (model tokens, runtime, tools, evaluation, plus human review time) divided by the tasks the agent actually completed. Better than cost per call or per conversation, because failed and escalated tasks still cost money.', s:'d8s11'},
  bbp:{t:'Build, buy or partner', d:'The AIB-C01 sourcing decision: build on Bedrock and AgentCore, buy a ready agent or SaaS (for example from AWS Marketplace), or partner with a consultancy or ISV. Decide per capability by differentiation, time to value, data sensitivity and the skills you have.', s:'d8s11'},
  awscaf:{t:'AWS Cloud Adoption Framework (CAF)', d:'AWS guidance that groups transformation capabilities into six perspectives (Business, People, Governance, Platform, Security, Operations) and four phases (Envision, Align, Launch, Scale). AWS also publishes a CAF for AI whitepaper.', s:'d8s11'},
  railens:{t:'Well-Architected Responsible AI Lens', d:'AWS Well-Architected lens (published 2025-11-19) for building and operating AI responsibly, organised around ten dimensions: controllability, privacy, security, safety, veracity, robustness, fairness, explainability, transparency and governance.', s:'d8s11'}
});
ABBR_EXTRA.push({
  'RAI':'Responsible AI - designing and running AI to maximise benefits and minimise risks.',
  'SRE':'Site reliability engineering - running production systems with reliability targets and automation.',
  'SQL':'Structured Query Language - how analysts and text-to-SQL agents query tables.',
  'MVP':'Minimum viable product - the smallest version that tests the idea with real users.',
  'TCO':'Total cost of ownership - build, run, staff and change costs over the life of a system.',
  'CSAT':'Customer satisfaction score - a support KPI.',
  'AHT':'Average handle time - minutes a person spends per support case.',
  'FTE':'Full-time equivalent - one person\'s working time, used to size savings.',
  'CRM':'Customer relationship management system, such as Salesforce.',
  'IDE':'Integrated development environment, such as VS Code or Kiro.',
  'ISV':'Independent software vendor - a company that sells software, often through AWS Marketplace.',
  'BYOC':'Bring your own cloud - the vendor\'s software runs in your cloud account.',
  'PCI':'Payment Card Industry Data Security Standard (PCI DSS) - rules for systems that store or process card data.'
});
