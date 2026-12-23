# 09 - Certifications the guide prepares for (checked 2026-12-21)

Tags: [V] primary source read today, [S] secondary only, [U] not verified.

## AWS Certified Generative AI Developer - Professional (AIP-C01)
See research/07 section 6 for the full task list. [V] https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01.html
- 65 scored + 10 unscored questions, 180 min, pass 750/1000, compensatory scoring, multiple choice and multiple response.
- Domains: 1 FM integration, data, compliance 31% | 2 Implementation and integration 26% | 3 AI safety, security, governance 20% | 4 Operational efficiency and optimization 12% | 5 Testing, validation, troubleshooting 11%.
- Agent-relevant tasks: 2.1 agentic solutions (Strands, AWS Agent Squad, MCP, ReAct with Step Functions, stopping conditions, human review), 2.5.5, 3.1 (Guardrails, prompt injection), 4.1.4 prompt caching, 4.3.4 tool-calling and multi-agent observability, 5.1.7 agent evaluation. AgentCore is an in-scope service.

## AWS Certified AI Business Strategist (AIB-C01)
[V] https://docs.aws.amazon.com/aws-certification/latest/ai-business-strategist-01/ai-business-strategist-01.html, domain 3 page, https://aws.amazon.com/certification/certified-ai-business-strategist/
- Business judgment, not AWS service knowledge ("does not assess knowledge of AWS AI services"). No coding. Target: PMs, sales, consultants, BD, LOB leaders.
- 130 minutes, scaled 100-1000, pass 700, multiple choice and multiple response. Question count not on the guide page [U]. The guide still carries a beta footnote; current beta vs standard status [U].
- Domains: 1 AI Fundamentals and Literacy 24% | 2 AI Strategy and Business Value Creation 28% | 3 AI Governance and Responsible AI Leadership 24% | 4 Business Readiness, Leadership, and AI Transformation 24%.
- Recommended AWS knowledge at a strategic level: Bedrock (pricing tiers, Guardrails, Knowledge Bases), SageMaker AI, Amazon Quick; AWS CAF; shared responsibility for AI; Well-Architected Responsible AI Lens; pricing models (consumption, instance, seat), Savings Plans, Pricing Calculator, Cost Explorer; AWS Marketplace for build-buy-partner.
- Domain 3 skills (read in full): responsible AI dimensions (fairness, explainability, privacy, safety, transparency, robustness); tradeoffs; governance by design; human oversight and safeguards (hallucination detection, guardrails, escalation criteria); governance structures; regulatory compliance; access controls; risk classification; production risk controls; bias drift; harmful content and IP; reliability risks (hallucination, data quality, model drift).
- Domains 1, 2, 4 task pages: to read at build time [U].

## Anthropic Claude Certification Program
[V] https://claude.com/blog/four-role-based-claude-certifications ; https://anthropic-partners.skilljar.com/claude-certified-architect-foundations-certification ; https://www.pearsonvue.com/us/en/anthropic.html
- Proctored, identity-verified, delivered by Pearson; Credly badge. Exams are available to members of the Claude Partner Network (free membership for firms); registration goes through a partner organization. [V] Whether AWS employees can register through AWS: [U] - aviaws to check.
- Credentials named by Anthropic [V]: Claude Certified Associate - Foundations, Claude Certified Developer - Foundations, Claude Certified Architect - Foundations, Claude Certified Architect - Professional. A fifth, Developer - Professional (CCDV-P), added Nov 2026 [S].
- Architect - Foundations covers Claude Code, the Claude Agent SDK, the Claude API and MCP; tests tradeoff decisions for real-world solutions [V Skilljar].
- Exam codes, formats, prices, weights [S] (yu-wenhao.com 2026-12-09, consistent with several study repos and mirrored copies of the official exam guide PDF):
  - CCAR-F: 60 questions, 120 min, pass 720/1000, $125. Domains: Agentic Architecture and Orchestration 27% | Tool Design and MCP Integration 18% | Claude Code Configuration and Workflows 20% | Prompt Engineering and Structured Output 20% | Context Management and Reliability 15%. Scenario-based: 4 of 6 scenarios drawn (customer support agent, code generation, multi-agent research, developer productivity, CI/CD, structured data extraction). Out of scope: fine-tuning, embedding/vector DB internals, computer use, streaming API implementation.
  - CCDV-F: 70 (60 scored), $125. Agents and Workflows 17, Applications and Integration 20, Claude Code 8, Eval/Testing/Debugging 10, Model Selection and Optimization 12, Prompt and Context Engineering 15, Security and Safety 8, Tools and MCP 10.
  - CCAR-P: 70 (60 scored), $175. Solution Design 18 (incl. choosing Anthropic API vs Bedrock vs Vertex vs Foundry, and the agent runtime: own loop, Agent SDK, headless Claude Code, Claude Managed Agents), Models/Prompting/Context 13, Integration 21 (incl. RAG vs agentic search vs full context), Evaluation/Testing/Optimization 17, Governance/Safety/Risk 16, Stakeholder Communication 7, Developer Productivity 8.
  - CCAO-F (Associate) $99 and CCDV-P $175 also exist. All: pass 720, valid 12 months, free renewal assessment, retake waits 14/30/90 days. Three exams moved to new content on 2026-12-07 [S].
- Action at build time: obtain the official CCAR-F exam guide PDF through Partner Academy (aviaws) to confirm weights and task statements before quoting them as [V].
