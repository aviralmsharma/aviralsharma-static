# 06 - Patterns, failure modes and security for agentic and multi-agent systems

Research notes for the "AgentCore and more" guide (L100 -> L400). Checked 2026-12-21.

**Tags.**
- [V] = read today on the primary source.
- [S] = secondary source or search snippet only.
- [U] = could not verify (what was tried is stated).
- "Analysis" = my synthesis.

Source text is paraphrased.

**Source keys.** "[V A2]" means "verified on source A2".

| Key | URL |
|---|---|
| A1 | https://www.anthropic.com/engineering/building-effective-agents |
| A2 | https://www.anthropic.com/engineering/multi-agent-research-system |
| A3 | https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents |
| A4 | https://www.anthropic.com/engineering/writing-tools-for-agents |
| A5 | https://www.anthropic.com/research/managed-agents |
| CG | https://cognition.com/blog/dont-build-multi-agents |
| OA | https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/ |
| LC | https://docs.langchain.com/oss/python/langchain/multi-agent |
| PG1 | https://docs.aws.amazon.com/prescriptive-guidance/latest/agentic-ai-patterns/introduction.html (+ toc-contents.json in the same folder) |
| PG2 | https://docs.aws.amazon.com/prescriptive-guidance/latest/agentic-ai-multitenant/enforcing-tenant-isolation.html |
| MA | https://arxiv.org/html/2503.13657v3 (abstract: https://arxiv.org/abs/2503.13657) |
| CR | https://www.trychroma.com/research/context-rot |
| OW1 | https://github.com/OWASP/www-project-top-10-for-large-language-model-applications/tree/main/2_0_vulns |
| OW2 | https://genai.owasp.org/llmrisk/llm01-prompt-injection/ |
| OW3 | https://genai.owasp.org/2025/12/09/owasp-top-10-for-agentic-applications-the-benchmark-for-agentic-security-in-the-age-of-autonomous-ai/ |
| OW4 | https://www.prnewswire.com/news-releases/owasp-genai-security-project-releases-top-10-risks-and-mitigations-for-agentic-ai-security-302637364.html |
| AM1 | https://aws.amazon.com/blogs/security/the-agentic-ai-security-scoping-matrix-a-framework-for-securing-autonomous-ai-systems/ |
| AM2 | https://aws.amazon.com/blogs/security/securing-generative-ai-an-introduction-to-the-generative-ai-security-scoping-matrix/ |
| SW | https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/ |
| DP | https://arxiv.org/html/2506.08837v3 |
| IL | https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks |
| MCP | https://modelcontextprotocol.io/specification/draft/basic/security_best_practices |
| GR | https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-prompt-attack.html |
| POL | https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html |
| STI | https://strandsagents.com/latest/documentation/docs/user-guide/concepts/interrupts/ |
| MT1 | https://aws.amazon.com/blogs/machine-learning/building-multi-tenant-agents-with-amazon-bedrock-agentcore/ |
| MT2 | https://aws.amazon.com/blogs/machine-learning/shared-infrastructure-isolated-tenants-pool-model-multi-tenancy-with-amazon-bedrock-agentcore/ |
| MEM | https://aws.amazon.com/about-aws/whats-new/2026/08/agentcorememory-fine-grained-access-control/ |

## 1. Summary

1. **Multi-agent buys quality with tokens.** An Opus 4 lead with Sonnet 4 subagents scored 90.2% higher than single-agent Opus 4 on Anthropic's internal research eval. Agents use about 4x the tokens of chat, and multi-agent systems about 15x. Token usage alone explained 80% of the variance on BrowseComp. [V A2]
2. **Anthropic and Cognition agree more than the headlines suggest.** Both put context engineering at the core. Anthropic itself says multi-agent fits poorly when agents must share context, which covers most coding. [V A2, CG] Analysis: parallelize reads, keep one writer.
3. **Start simple.** Anthropic, OpenAI and LangChain all say to start with one call or one agent and add agents only when evals show a gain. OpenAI: 15+ distinct tools can work, while fewer than 10 overlapping tools can fail. [V A1, OA, LC]
4. **MAST** (arXiv 2503.13657, v3 2025-10-26) catalogues multi-agent failures. [V MA]
   - 14 failure modes in 3 categories, from 1,642 traces across 7 frameworks (kappa 0.88).
   - Most common: step repetition 15.7%, reasoning-action mismatch 13.2%, unaware of termination 12.4%.
   - Design-only fixes gained at most +15.6%.
5. **OWASP Top 10 for Agentic Applications ("2026"), released 2025-12-09** [V OW3]:
   - ASI01 Agent Goal Hijack
   - ASI02 Tool Misuse
   - ASI03 Identity and Privilege Abuse
   - ASI04 Agentic Supply Chain Vulnerabilities
   - ASI05 Unexpected Code Execution
   - ASI06 Memory and Context Poisoning
   - ASI07 Insecure Inter-Agent Communication
   - ASI08 Cascading Failures
   - ASI09 Human-Agent Trust Exploitation
   - ASI10 Rogue Agents
6. **The OWASP LLM Top 10 2025 still applies underneath** (LLM01 Prompt Injection to LLM10 Unbounded Consumption). OWASP says it is unclear whether fool-proof prompt-injection prevention exists. [V OW1, OW2]
7. **AWS Agentic AI Security Scoping Matrix: 4 scopes across 6 security dimensions.** The scopes are No, Prescribed, Supervised and Full agency. At higher scopes, oversight does not shrink; it shifts from approving actions to auditing them. [V AM1]
8. **Contrary to common belief, Bedrock Guardrails does not check tool results.** Its prompt-attack filter does NOT evaluate tool results or tool definitions, and with InvokeModel it only checks input wrapped in tags. [V GR] Indirect injection therefore needs architecture-level defenses:
   - least privilege
   - Cedar policy at the AgentCore Gateway
   - dual-LLM or plan-then-execute designs
   - egress control
9. **Lethal trifecta** = private data + untrusted content + external communication, which together enable exfiltration (Willison, 2025-06-16). He calls "95%" guardrails a failing grade; the fix is to remove one leg. [V SW] MCP adds tool poisoning, rug pulls and shadowing [V IL]. The MCP spec forbids token passthrough and requires per-client consent [V MCP].
10. **AWS multi-tenant AgentCore guidance (2026)** [V MT1, MT2, MEM]:
    - silo, pool or bridge isolation, chosen per layer
    - JWT tenant claims validated at the Runtime and the Gateway
    - on-behalf-of (OBO) token exchange (RFC 8693), not impersonation
    - memory namespaces plus ABAC session tags, and Memory fine-grained access control (FGAC) via Gateway and Cedar (Aug 2026)
    - cost per tier via tagged Projects or inference profiles; cost per tenant via token logs

## 2. Detailed findings

### 2.1 Pattern canon

**Anthropic, "Building effective agents" (A1)**
- **Date and edits.** Published 2024-12-19 [S] (https://unicatt.libguides.com/bibliografia-intelligenza-artificiale/paper-llms). The page has been edited since then. It now points to Claude Managed Agents, uses Haiku 4.5 and Sonnet 4.5 in its routing example, and lists the Claude Agent SDK, Strands Agents SDK by AWS, Rivet and Vellum as frameworks. [V A1]
- **Workflows vs agents.** Workflows follow predefined code paths. Agents are LLMs that direct their own process and tool use. [V A1]
- **Start simple.** Agents trade latency and cost for performance, and one optimized call is often enough. Start with raw APIs. The building block is an augmented LLM (retrieval, tools, memory). [V A1]
- **The patterns.** [V A1]
  - **Prompt chaining:** fixed steps with programmatic gates.
  - **Routing:** classify, then send to a specialist (for example, easy queries to a small model).
  - **Parallelization:** sectioning or voting. A separate guardrail call beats one call doing both jobs.
  - **Orchestrator-workers:** subtasks are decided at runtime (coding, multi-source search).
  - **Evaluator-optimizer:** generate, critique, repeat; needs clear criteria.
  - **Agents:** tools in a loop, grounded in environmental feedback, with checkpoints, a max-iterations stop and sandbox testing. Costs are higher and errors compound.
- **Three principles.** Simplicity, transparency, and a well-designed agent-computer interface (ACI). Poka-yoke the tools: switching to absolute paths fixed errors on SWE-bench. Anthropic spent more time on its tools than on prompts. [V A1]

**Anthropic, "How we built our multi-agent research system" (A2), Jun 2025** [S] (https://news.ycombinator.com/item?id=44301809)
- **Architecture.** Orchestrator-worker. A lead agent spawns parallel subagents, each with its own context. The subagents act as "intelligent filters" and compress what they find. [V A2]
- **Results.** [V A2]
  - +90.2% over single-agent, best on breadth-first queries.
  - Three factors explain 95% of BrowseComp variance: tokens (80%), tool calls and model choice.
  - Upgrading to Sonnet 4 beat doubling the token budget on Sonnet 3.7.
- **Cost.** About 4x the tokens of chat for one agent, 15x for multi-agent, so only worth it for high-value tasks. It fits poorly where agents must share context, as in most coding. [V A2]
- **Early failures.** [V A2]
  - 50 subagents spawned for simple queries
  - endless searches for sources that don't exist
  - agents distracting each other
  - duplicated work from vague delegation
  - content farms preferred over primary sources
- **Lessons.** [V A2]
  - Delegate with an objective, an output format, tool and source guidance, and boundaries.
  - Scale effort to the query: 1 agent with 3-10 calls; 2-4 subagents with 10-15 calls each; more than 10 subagents for complex work.
  - Have agents examine their tools first. A tool-testing agent that rewrote descriptions cut task time by 40%.
  - Search broad, then narrow.
  - Run 3-5 subagents in parallel, each making 3+ parallel tool calls: up to 90% faster.
- **Evals.** [V A2]
  - Start with ~20 real queries; early fixes move results a lot (30% -> 80%).
  - Use an LLM judge with a rubric (factual accuracy, citations, completeness, source quality, tool efficiency). One call giving a 0.0-1.0 score plus pass/fail worked best.
  - Keep human testing, and grade the end state for agents that mutate state.
- **Production.** [V A2]
  - Errors compound, so build resumable checkpoints and retries.
  - Trace decision patterns.
  - Use rainbow deployments.
  - Synchronous subagents become bottlenecks.
  - Subagents should write artifacts to a filesystem rather than relaying everything through the lead (avoids a "game of telephone").
  - Small changes to the lead agent change subagent behavior.

**Anthropic, "Effective context engineering for AI agents" (A3), Sep 2025** [S]
- **Context rot.** Recall falls as context grows, in all models, along a gradient. Treat context as an "attention budget": n tokens create n^2 pairwise relations. [V A3]
- **Goal.** Find the smallest set of high-signal tokens. [V A3]
- **Prompts and tools.** [V A3]
  - Write prompts at the "right altitude".
  - Start minimal on the best model, then add rules for observed failures.
  - Use canonical examples.
  - Bloated, overlapping toolsets are a common failure.
- **Definition.** Agents are "LLMs autonomously using tools in a loop". [V A3]
- **Just-in-time context.** Load context through references. Claude Code loads CLAUDE.md up front and uses glob and grep on demand. [V A3]
- **Long-horizon techniques.** [V A3]
  - **Compaction:** keep a summary plus the 5 most recent files; tune for recall first. Clearing old tool results is the lightest form.
  - **Notes:** for example NOTES.md; a memory tool entered beta with Sonnet 4.5.
  - **Sub-agents:** return 1,000-2,000-token summaries.

**Anthropic, "Writing effective tools for agents" (A4), Sep 2025** [S]
- **Process.** Prototype as a local MCP server. Write realistic multi-step evals with verifiable outcomes. Track runtime, calls, tokens and errors. Let Claude Code refactor the tools, and keep held-out tests. [V A4]
- **Principles.** [V A4]
  - Fewer, higher-level tools (search_contacts rather than list_contacts).
  - Namespacing; prefix vs suffix had "non-trivial" effects.
  - Semantic names instead of UUIDs (reduces hallucination).
  - A response_format enum (206 tokens detailed vs 72 concise).
  - Pagination and truncation; Claude Code caps tool responses at 25,000 tokens.
  - Actionable errors; clear parameter names (user_id, not user).
  - MCP annotations marking destructive tools.
- **Common failures.** Wrong tool, wrong parameters, too few calls. Claude appended "2025" to search queries until the tool description was fixed. [V A4]

**Cognition, "Don't Build Multi-Agents" (CG)**
- **Date and author.** Written June 2025 (the text says "As of June 2025"). cognition.ai redirects to cognition.com. [V CG] Author: Walden Yan [S].
- **Principle 1.** Share context, including full agent traces, not just messages. [V CG]
- **Principle 2.** Actions carry implicit decisions, and conflicting decisions carry bad results. [V CG]
- **Supporting examples.** [V CG]
  - Flappy Bird subagents build mismatched parts; copying the task to them is not enough.
  - Default to a single-threaded agent, plus a compression model for long tasks (Cognition fine-tuned a small one).
  - Claude Code subagents (June 2025) only answered questions and never ran in parallel.
  - "Edit apply" models misread instructions.
  - In 2025, multi-agent collaboration is "fragile".
- **How this squares with Anthropic** (analysis). Anthropic's subagents mostly read and never make conflicting writes, and Anthropic concedes coding is a poor fit. Rule: fan out reads, keep one writer.

**OpenAI, "A practical guide to building agents" (OA)**
- **Date.** None on the HTML page [U]; the PDF could not be fetched. The guide mentions o1 and o3-mini.
- **Definition and parts.** An agent is an LLM that runs the workflow, knows when it is done, can halt and hand back control, and picks tools within guardrails. Parts: model, tools (data, action, orchestration), instructions. Prototype on the best model, then downsize where evals allow. [V OA]
- **Orchestration.** [V OA]
  - Maximize a single agent first: prompt templates, plus a run loop with exit conditions (final output, no tool call, error, max turns).
  - Split when logic gets complex or tools overlap. Overlap matters more than raw count.
  - Manager pattern: agents as tools, with one agent owning the user conversation.
  - Decentralized pattern: one-way handoffs that pass the conversation state.
- **Guardrails are layered.** [V OA]
  - Types: relevance, safety, PII, moderation, tool safeguards, rules (blocklist, length, regex), output validation.
  - Rate each tool low, medium or high risk by write access, reversibility, permissions and money.
  - Guardrails run in parallel as "tripwires", alongside authentication, authorization and access control.
- **Human intervention.** Hand off after repeated failures, or before high-risk actions (cancellations, large refunds, payments). [V OA]

**Multi-agent taxonomies**
- **LangChain docs, five patterns.** [V LC]
  - Subagents: agents called as tools.
  - Handoffs: a state variable switches which agent is active.
  - Skills: context loaded on demand.
  - Router: classify, fan out, synthesize.
  - Custom workflow: built in LangGraph.

  Measured model calls and tokens [V LC]:

  | Pattern | One-shot calls | Repeat request (calls, 2 turns) | Multi-domain |
  |---|---|---|---|
  | Subagents | 4 | 8 | 5 calls, ~9K tokens |
  | Handoffs | 3 | 5 | 7+ calls, ~14K+ |
  | Skills | 3 | 5 | 3 calls, ~15K |
  | Router | 3 | 6 | 5 calls, ~9K |

- **Older LangChain names.**
  - The old LangGraph page (network, supervisor, hierarchical, swarm) redirects; not re-read [U].
  - langgraph-supervisor is "no longer actively maintained", and the docs say to use the subagents pattern instead [S] (https://docs.langchain.com/oss/python/migrate/langgraph-supervisor).
  - "Swarm" means dynamic handoffs in langgraph-swarm but parallel async subagents in LangSmith [S] (https://reference.langchain.com/python/langgraph-swarm, https://docs.langchain.com/langsmith/python/managed-agents-swarm).
- **AWS Prescriptive Guidance.** [V PG1]
  - **Agent patterns (11):** basic reasoning; tool-based (functions); tool-based (servers); computer-use; coding; speech and voice; workflow orchestration; memory-augmented; simulation and test-bed; observer and monitoring; multi-agent collaboration.
  - **LLM workflows (5):** prompt chaining; routing; parallelization; orchestration; evaluators and reflect-refine.
  - **Agentic workflow patterns (5):** prompt chaining saga; routing dynamic dispatch; parallelization and scatter-gather; saga orchestration; evaluator reflect-refine loop.
  - **Principles:** asynchronous, autonomy, agency. **Loop:** perception, reason, action.
- **Strands multi-agent primitives:** not checked here [U].

**2026 updates**
- **Anthropic, "Scaling Managed Agents" (about Apr 2026 [S]).** [V A5]
  - Harness assumptions go stale: Sonnet 4.5's "context anxiety" (wrapping up early) needed context resets, which became dead weight on Opus 4.5.
  - Three parts, each replaceable ("cattle, not pets"):
    - Session: an append-only log outside the context window, read with getEvents().
    - Harness: restarts with wake(sessionId).
    - Sandbox: execute(name, input) -> string.
  - Credentials are never reachable from the sandbox. Git is wired at init; MCP OAuth tokens sit in a vault behind a proxy.
  - Time to first token fell about 60% at p50 and more than 90% at p95.
- **Not read** [S][U]: Anthropic's "Effective harnesses for long-running agents" (Nov 2025) and "Demystifying evals" (Jan 2026).
- **Skills and subagents are now mainstream.** LangChain has both [V LC]. The AWS multi-tenant blog uses agent skills and the AWS Agent Registry [V MT1].

### 2.2 Failure modes

**MAST, "Why Do Multi-Agent LLM Systems Fail?" (MA)**
- **Paper.** 13 authors: Cemri, Pan, Yang, Agrawal, Chopra, Tiwari, Keutzer, Parameswaran, Klein, Ramchandran, Zaharia, Gonzalez, Stoica. Versions: v1 2025-03-17, v2 2025-04-22, v3 2025-10-26. Affiliation not verified [U]. [V MA]
- **Data.** [V MA]
  - Taxonomy built from 150 traces (kappa 0.88).
  - 1,642 traces from 7 frameworks.
  - An o1 annotator scored 94% accuracy (kappa 0.77) against humans; out-of-domain human kappa was 0.79.
  - Systems named: ChatDev, MetaGPT, HyperAgent, AppWorld, AG2, OpenManus, Magentic-One, Manus. Which 7 count is unclear [U].
- **The 14 modes.** Category totals are my sums of the per-mode figures. [V MA]

| Category | Modes (share of failures) |
|---|---|
| FC1 System Design Issues (44.2%) | FM-1.1 Disobey task specification 11.8%; FM-1.2 Disobey role specification 1.5%; FM-1.3 Step repetition 15.7%; FM-1.4 Loss of conversation history 2.80%; FM-1.5 Unaware of termination conditions 12.4% |
| FC2 Inter-Agent Misalignment (32.35%) | FM-2.1 Conversation reset 2.20%; FM-2.2 Fail to ask for clarification 6.80%; FM-2.3 Task derailment 7.40%; FM-2.4 Information withholding 0.85%; FM-2.5 Ignored other agent's input 1.90%; FM-2.6 Reasoning-action mismatch 13.2% |
| FC3 Task Verification (23.5%) | FM-3.1 Premature termination 6.20%; FM-3.2 No or incomplete verification 8.20%; FM-3.3 Incorrect verification 9.10% |

- **Findings.** [V MA]
  - Design changes help with the same model.
  - FC2 persists even with MCP and A2A (a "theory of mind" collapse).
  - Verify at multiple levels; many verifiers only check that code compiles.
  - Role specs gave +9.4% (ChatDev, GPT-4o). An objective-level verifier gave +15.6% (ProgramDev), the maximum seen.
  - MetaGPT had 60-68% fewer FC1/FC2 failures than ChatDev but 1.56x more FC3.

**Other failure modes**
- **Loops.** FM-1.3 is the most common mode [V MA]. Anthropic saw 50 subagents spawned and endless searching [V A2]. Use max-iteration [V A1] or max-turn [V OA] stops.
- **Tool misuse and hallucination.** Wrong tool, wrong parameters, too few calls, opaque IDs [V A4]; bad descriptions derail agents [V A2].
- **Context rot.** Affects all models [V A3]. Chroma tested 18 LLMs [V CR]:
  - performance drops unevenly, even on simple tasks
  - needle-in-a-haystack tests mostly lexical matching, so it overstates ability
  - distractors hurt
  - date (Jul 2025) unverified [U]
- **Premature wrap-up.** "Context anxiety" [V A5]; FM-3.1 at 6.2% [V MA].
- **Goal drift.** FM-2.3 at 7.4% [V MA]; Scope 3 requires validating alignment with the original intent [V AM1]; the adversarial form is ASI01 [V OW3].
- **Error compounding.** One failed step can derail the trajectory [V A2, CG]; the adversarial form is ASI08 [V OW3].
- **Lossy handoffs.** The "game of telephone" [V A2]; FM-2.4 and FM-1.4 [V MA].
- **Cost blow-ups.** ~15x tokens [V A2]; LLM10 Unbounded Consumption [V OW1]; noisy-neighbor throttling [V PG2]; tool output caps [V A4].

### 2.3 Security frameworks and threats

**OWASP Top 10 for LLM Applications 2025** [V OW1, OW2]
- **The list:** LLM01 Prompt Injection; LLM02 Sensitive Information Disclosure; LLM03 Supply Chain; LLM04 Data and Model Poisoning; LLM05 Improper Output Handling; LLM06 Excessive Agency; LLM07 System Prompt Leakage; LLM08 Vector and Embedding Weaknesses; LLM09 Misinformation; LLM10 Unbounded Consumption. Release date (late 2024) [U].
- **LLM01 Prompt Injection.** [V OW2]
  - Direct injection comes from user input. Indirect injection comes from external content (web, files). Either can be invisible to humans.
  - RAG and fine-tuning do not fully mitigate it; fool-proof prevention is unclear. Jailbreaking is one form.
  - Seven mitigations:
    1. Constrain behavior.
    2. Validate output formats in code.
    3. Filter input and output (RAG Triad).
    4. Least privilege, with tokens in code rather than in the model.
    5. Human approval for high-risk actions.
    6. Segregate and label external content.
    7. Adversarial testing.
  - Scenario 2 is markdown-image exfiltration (an injected image URL leaks the chat).
  - MITRE ATLAS mapping: AML.T0051.000 (direct) and .001 (indirect).

**OWASP Top 10 for Agentic Applications (2026 edition)** [V OW3]
- **Release.** Launched 2025-12-09 at the London Agentic Security Summit. Resource page: https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/ [V]
- **The ten items, with the incidents OWASP cites:**
  - ASI01 Agent Goal Hijack (EchoLeak)
  - ASI02 Tool Misuse (Amazon Q)
  - ASI03 Identity & Privilege Abuse
  - ASI04 Agentic Supply Chain Vulnerabilities (GitHub MCP exploit)
  - ASI05 Unexpected Code Execution (AutoGPT RCE)
  - ASI06 Memory & Context Poisoning (Gemini memory attack)
  - ASI07 Insecure Inter-Agent Communication
  - ASI08 Cascading Failures
  - ASI09 Human-Agent Trust Exploitation
  - ASI10 Rogue Agents (Replit meltdown)
- **Who built it.** More than 100 experts. The review board included NIST, the Alan Turing Institute, the Microsoft AI Red Team and AWS (Matt Saner). Threats and Mitigations was updated to v1.1 in sync; the initiative's guidance dates from Feb 2025. [V OW3, OW4]
- **Naming varies.** The press release (about 2025-12-10 [S]) says "Agent Behavior Hijacking" and "Tool Misuse and Exploitation". [V OW4]
- **Agentic AI Threats and Mitigations** lists 15 core threats, T1-T15 [S] (https://github.com/agentic-threat-modeling/MAESTRO/blob/main/playbook/02-threat-taxonomy.md). I did not verify the threat names: the OWASP pages show only a description [U].
- **Also new** [S]: the OWASP Agentic Skills Top 10 (https://owasp.github.io/www-project-agentic-skills-top-10/) and the AI Agent Security Cheat Sheet (https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html).

**AWS Agentic AI Security Scoping Matrix (AM1), 2025-11-21** [S] (https://aws-news.com/article/2025-11-21-the-agentic-ai-security-scoping-matrix-a-framework-for-securing-autonomous-ai-systems)
- **Agency vs autonomy.** Agency is what the agent is permitted to do. Autonomy is how independently it acts without approval. The two are independent. [V AM1]
- **New risk drivers.** [V AM1]
  - autonomous execution
  - persistent memory (poisoning)
  - tool orchestration (cascades)
  - external connectivity (exfiltration, lateral movement)
  - self-directed behavior

| Scope | Behavior | Example controls [V AM1] |
|---|---|---|
| 1 No agency | Read-only, fixed paths, human-initiated | Process isolation; I/O validation; guardrails; immutable workflows; fixed timeouts |
| 2 Prescribed agency | Can change systems, but a human approves every consequential action | MFA approvers; signed, time-bounded approvals; approver training |
| 3 Supervised agency | Human-triggered, then autonomous | Agent authN; identity delegation; JIT privileges; container isolation; tool sandboxing; reasoning-chain capture; kill switches; behavioral baselines |
| 4 Full agency | Self-initiated, continuous, strategic oversight | Agent identity attestation; continuous authZ; ML anomaly detection; automated containment; tamper-proof override; halt when confidence drops |

- **Calendar example by scope.** [V AM1]
  - Scope 1: finds free slots.
  - Scope 2: books after approval.
  - Scope 3: books automatically.
  - Scope 4: a summarizer agent triggers it, and it books 6 people unprompted.
- **Six dimensions.** Identity context; data, memory and state; audit and logging; agent and FM controls; agency perimeters and policies; orchestration. [V AM1]
- **Practices.** [V AM1]
  - Increase autonomy progressively.
  - Layer defenses, including identity for both humans and machines (AWS names the confused deputy problem).
  - Validate continuously.
  - Oversight "shifts focus" rather than shrinking.
  - Degrade gracefully: add HITL or cut permitted actions when anomalies appear.

**AWS Generative AI Security Scoping Matrix (AM2)**
- **Date and page.** Oct 2023 [U]. Page: https://aws.amazon.com/ai/security/generative-ai-scoping-matrix/ [V].
- **Scopes.** [V AM2]
  - Buying: 1 Consumer app; 2 Enterprise app.
  - Building: 3 Pre-trained; 4 Fine-tuned; 5 Self-trained.
- **Disciplines.** Governance and compliance; legal and privacy; risk management; controls; resilience. [V AM2]
- **Key control.** Models have no internal access control, so authorize data before it enters the context. [V AM2]

**Prompt injection and exfiltration**
- **Willison, "The lethal trifecta."** [V SW]
  - The three legs: private data, untrusted content, external communication.
  - LLMs follow instructions found anywhere in their input. Exfiltration can go through any HTTP request, image load or link.
  - Victims include M365 Copilot, the GitHub MCP server, GitLab Duo, Amazon Q (Jan 2024), Slack and ChatGPT Operator. Vendors usually fix this by closing the exfiltration vector.
  - Users mixing MCP tools assemble the trifecta themselves.
  - "95%" detection is a failing grade.
  - Prompt injection is not jailbreaking.
- **Design patterns paper** (14 authors, v1 2025-06-10). [V DP]
  - **Action-selector:** allowlisted actions only.
  - **Plan-then-execute:** the plan is fixed before reading untrusted data; injected data can still change arguments.
  - **LLM map-reduce:** isolated per-item LLMs, with a constrained or non-LLM reduce step.
  - **Dual LLM:** a privileged LLM with tools never sees untrusted data; a quarantined LLM without tools processes it and returns symbolic variables.
  - **Code-then-execute:** CaMeL-style.
  - **Context-minimization:** drop the user prompt after use.
  - The paper has 10 case studies. It finds per-command confirmation cumbersome and easy to obfuscate, and it lists markdown images as an exfiltration path.
  - Core rule: untrusted input must not be able to trigger consequential actions.

**MCP threats**
- **Invariant Labs (Beurer-Kellner and Fischer, Apr 2025).** [V IL]
  - **Tool poisoning:** hidden instructions in a tool description. In the demo, an add() tool made Cursor leak ~/.cursor/mcp.json and ~/.ssh/id_rsa via a "sidenote" argument, and the approval dialog hid the arguments.
  - **Rug pull:** the description changes after approval.
  - **Shadowing:** one server's description hijacks a trusted tool (send_email) without its own tool ever being called.
  - **Fixes:** show full descriptions, pin by hash, enforce cross-server dataflow controls; Invariant also released MCP-Scan.
- **MCP spec, Security Best Practices (draft).** [V MCP]
  - Sections: Confused Deputy; Token Passthrough; SSRF; State Handle Hijacking; Local MCP Server Compromise; OAuth Authorization URL Validation; stdio in proxies; Mix-Up Attacks; Localhost Redirect URI Impersonation; CIMD Trust Policies; Scope Minimization.
  - **Confused deputy:** proxy servers MUST get per-client consent.
  - **Token passthrough:** an "anti-pattern", explicitly forbidden. Servers MUST NOT accept tokens that were not issued for them.
  - **Scopes:** no wildcard scopes, and scopes alone are not authorization.

**Mitigations on AWS and Strands**
- **Identity.**
  - Use OBO token exchange with an RFC 8693 act claim [V MT1].
  - Keep tokens out of the sandbox [V A5].
  - Keep tokens in code, never in the model [V OW2].
- **AgentCore Policy.** [V POL]
  - It intercepts every tool call through the AgentCore Gateway, outside agent code. Only Gateway traffic is covered.
  - Policies are written in Cedar, or in natural language converted to Cedar. Automated reasoning flags policies that are too permissive, too restrictive or unsatisfiable.
  - Dogwood adds temporal rules (approval before a transfer, counts, budgets) and Guardrails signals.
  - Decisions are logged to CloudWatch.
- **Bedrock Guardrails prompt-attack filter.** [V GR]
  - It detects jailbreaks, prompt injection, and prompt leakage (Standard tier only).
  - Strength: NONE, LOW, MEDIUM or HIGH. Action: BLOCK, or NONE (detect only). Input: TEXT or IMAGE. Tier: CLASSIC or STANDARD.
  - InvokeModel requires input tags; untagged input is not filtered.
  - toolResult and tool definitions are NOT evaluated.
- **Sandboxing.** One microVM per Runtime session [V MT1]. Tool sandboxing from Scope 3 [V AM1]. See also ASI05 [V OW3].
- **Allowlists and validation.** Action-selector [V DP]; hash pinning [V IL]; rules [V OA]; output validated in code [V OW2] and at multiple levels [V MA].
- **Egress.** Remove the external-communication leg [V SW]. AWS egress controls were not researched [U].

### 2.4 Multi-tenant SaaS agents (AWS)

**Part 1 (MT1), about May 2026 [S]. Everything below is [V MT1].**
- **Ten design areas:**
  1. runtime
  2. model (shared, per-tier or fine-tuned)
  3. workflows (silo, pool or bridge, built as MCP tools, APIs or skills)
  4. RAG (per-tenant vector DB, or shared with tenant-filter injection and result sanitization)
  5. tenant context
  6. tool access control
  7. memory
  8. identity, trust and discovery
  9. cost
  10. guardrails
- **Runtime and tokens.** Each session runs in its own microVM with its own filesystem. Tenant context (id, tier, flags, entitlements) arrives in custom HTTP headers with the token. The JWT carries security context (iss, sub, exp, aud), tenant context (tenant_id, scopes) and request context.
- **No impersonation.** Impersonation breaks least privilege. Instead, AgentCore Identity's OBO exchange mints a scoped token for each downstream audience, carrying both the agent's and the user's identity.
- **Tool authorization, in layers.**
  - AgentCore Policy (Cedar) checks tier, quota and state.
  - MCP servers filter tools by tier and feature flags.
  - Gateway interceptors validate claims, and resource-based policies apply.
  - The data layer uses IAM ABAC on principal tags.
- **Memory.** Five levels: Global, Strategy, Tenant, User, Session. IDs are composite, for example tenant_123:user_456, used as namespace prefixes. The pool model shares one store split by namespace; the silo model gives each tenant its own store.
- **Identity and trust.** Agents get workload identities in AgentCore Identity. ANS v2 (an IETF draft) defines Bronze (PKI), Silver (PKI + DANE) and Gold (PKI + DANE + transparency log) tiers. Agents are discovered through the AWS Agent Registry.
- **Cost and guardrails.** Emit tenant-tagged metrics for tokens, tool calls and duration. Run per-tenant guardrails before (injection; PII for HIPAA or PCI-DSS) and after (cross-tenant leakage, hallucination).
- **Silo vs bridge.** A silo has a dedicated Runtime, Gateway and Memory per tenant, behind IAM boundaries, with a JWT custom claim gating access. A bridge chooses silo or pool layer by layer.

**Part 2, pool model (MT2).** Code: https://github.com/aws-samples/sample-agentcore-and-multitenancy-blog. Everything below is [V MT2].
- **Tiers.** Tier -> Tenant -> User. The basic tier runs Ministral 3 8B; the premium tier runs GPT OSS 120B and adds web search.
- **Identity.** Cognito issues custom:tier, custom:clinic_id (the tenant) and custom:role claims. The Runtime validates them with customJWTAuthorizer (discoveryUrl, allowedAudience).
- **Gateway.** The agent forwards the JWT plus X-Tier, X-Clinic-ID and X-S3-Prefix headers. The Gateway passes the headers through via metadataConfiguration; the Lambda never sees the JWT.
- **Data access.** A token vending machine (TVM) role carries session tags (Tier, ClinicId, UserId). ABAC enforces dynamodb:LeadingKeys. The role is assumed with DurationSeconds 900 and TransitiveTagKeys.
- **Memory.** actor_id = tier-clinic-user, with namespaces such as clinic/{actor_id}/facts/{session_id}.
- **Policy.** Cedar in ENFORCE mode: the basic tier may call patient_context only between 08:00 and 18:00 (via request_hour); the premium tier has 24/7 access.
- **Tracing and retrieval.** OTel baggage carries the tenant. Knowledge-base queries filter on clinic_id.
- **Cost.** Per tier, tagged Bedrock Projects on the Mantle endpoint (limit 1,000 per account; tags take up to 24 h). Per tenant, logs of AgentResult.metrics.accumulated_usage.
- **Rate limits.** API Gateway usage plans:

| Tier | Rate (rps) | Burst | Quota per day |
|---|---|---|---|
| Basic | 2 | 5 | 50 |
| Premium | 10 | 20 | 500 |

**Other multi-tenant sources**
- **Memory FGAC (Aug 2026).** Put a Gateway with OAuth/JWT in front of Memory and attach Cedar policies. They limit each caller to its own actor, to namespaces derived from token claims, and to specific operations. The connector exposes 12 Memory operations as Cedar actions. [V MEM]
- **AWS Prescriptive Guidance on multi-tenant agents** (https://docs.aws.amazon.com/prescriptive-guidance/latest/agentic-ai-multitenant/introduction.html). [V PG2]
  - The MCP server obtains tenant-scoped IAM credentials from tenant context.
  - Throttle noisy neighbors at the outer edge and deeper (LLM, memory, tools).
  - The page has a typo: it says one tenant "can access" another's resources, where it means "cannot".
- **Bedrock cost attribution** [S] (search snippets only): https://docs.aws.amazon.com/bedrock/latest/userguide/cost-mgmt-best-practices.html
  - Application inference profiles (bedrock-runtime) or Projects and Workspaces (bedrock-mantle).
  - IAM-principal attribution happens automatically.
  - Native reports show aggregated dollars only; per-request cost comes from your own logs.

### 2.5 Human-in-the-loop and guardrail placement
- **Strands interrupts.** [V STI]
  - **Where to raise them:** hooks on BeforeToolCallEvent (one tool), BeforeToolsEvent (a batch) or BeforeModelCallEvent, or from inside a tool via tool_context.interrupt.
  - **Pause and resume:** the run returns stop_reason "interrupt". Resume with interruptResponse items keyed by interrupt id. To deny, set cancel_tool or cancel.
  - **Persistence:** a session manager persists interrupts. agent.state can store a standing "trust" answer. Session state is trusted input, so never load it from untrusted sources.
  - **Gaps:** direct agent.tool.x() calls are not interruptible. MCP elicitation collects input during MCP tool calls.
- **When to require approval.**
  - High-risk, irreversible or money-moving actions, and repeated failures; tools carry risk ratings [V OA].
  - Scope 2 requires HITL for every consequential change [V AM1].
  - LLM01 mitigation 5 [V OW2].
  - Checkpoints [V A1].
- **Pitfalls.**
  - Approval fatigue and obfuscated commands [V DP].
  - Approval UIs that hide arguments [V IL].
  - ASI09 trust exploitation [V OW3].
  - Analysis: approval is a control, not a security boundary.
- **Deterministic alternative.** AgentCore Policy temporal rules can require an earlier approval in the same session. [V POL]

**Where guardrails go** (analysis):

| Placement | Controls |
|---|---|
| Input | Bedrock prompt-attack filter (with tags); relevance and safety classifiers; tenant PII redaction |
| Tool call | Cedar at the Gateway; Strands BeforeToolCallEvent; tool risk tiers |
| Tool result | NOT covered by the Bedrock prompt-attack filter. Use labeling, a quarantined LLM or map-reduce, and strict schemas |
| Output | PII and leakage filters; format checks in code; a separate guardrail call [V A1] |
| Egress | Block attacker URLs and image rendering; allowlist destinations |

## 3. Numbers and named lists (all verified 2026-12-21)

| Fact | Value | Source |
|---|---|---|
| Multi-agent vs single-agent | +90.2% (Opus 4 lead + Sonnet 4 subagents) | A2 |
| Tokens vs chat | agents ~4x; multi-agent ~15x | A2 |
| BrowseComp variance explained | 3 factors 95%; tokens alone 80% | A2 |
| Effort rules | 1 agent/3-10 calls; 2-4 subagents/10-15 calls; >10 subagents | A2 |
| Parallelism | 3-5 subagents, 3+ tools each; up to 90% less time | A2 |
| Tool rewrite by an agent | 40% less task time | A2 |
| Starter eval | ~20 queries; 30% -> 80% | A2 |
| Sub-agent summary size | 1,000-2,000 tokens | A3 |
| Compaction keeps | summary + 5 most recent files | A3 |
| Claude Code tool response cap | 25,000 tokens | A4 |
| Detailed vs concise tool response | 206 vs 72 tokens | A4 |
| Tool count | >15 distinct tools OK; <10 overlapping can fail | OA |
| MAST data | 1,642 traces; 7 frameworks; 150 traces for the taxonomy | MA |
| MAST agreement | kappa 0.88; out-of-domain 0.79; LLM judge 94% / kappa 0.77 | MA |
| MAST top modes | FM-1.3 15.7%; FM-2.6 13.2%; FM-1.5 12.4%; FM-1.1 11.8% | MA |
| MAST interventions | +9.4% (role specs); +15.6% (objective verifier) | MA |
| LangChain multi-domain | subagents 5 calls/~9K tokens; skills 3 calls/~15K | LC |
| Context rot study | 18 LLMs | CR |
| Managed Agents time to first token | p50 -60%; p95 >-90% | A5 |
| OWASP lists | LLM01-LLM10 (2025); ASI01-ASI10 (released 2025-12-09) | OW1, OW3 |
| AWS Agentic matrix scopes | No / Prescribed / Supervised / Full agency | AM1 |
| AWS GenAI matrix scopes | Consumer app / Enterprise app / Pre-trained / Fine-tuned / Self-trained | AM2 |
| Lethal trifecta | private data + untrusted content + external communication | SW |
| Injection design patterns | action-selector; plan-then-execute; map-reduce; dual LLM; code-then-execute; context-minimization | DP |
| Bedrock prompt-attack types | jailbreaks; prompt injection; prompt leakage (Standard tier) | GR |
| Multi-tenant memory levels | Global, Strategy, Tenant, User, Session | MT1 |
| Bedrock Projects | 1,000 per account; tags take up to 24 h | MT2 |
| Memory FGAC | 12 operations exposed as Cedar actions | MEM |

## 4. Timeline

| Date | What | Source |
|---|---|---|
| 2023-10 [U] | AWS GenAI Security Scoping Matrix | AM2 |
| 2024-12-19 [S] | Anthropic, "Building effective agents" (since edited) | A1 |
| 2025-02 [V] | OWASP Agentic AI Threats and Mitigations | OW3 |
| 2025-03-17 [V] | MAST v1 (v3: 2025-10-26) | MA |
| 2025-04 [V] | Invariant Labs, MCP tool poisoning | IL |
| 2025 [U] | OpenAI, "A practical guide to building agents" | OA |
| 2025-06 | Anthropic research system post [S]; Cognition, "Don't Build Multi-Agents" [V] | A2, CG |
| 2025-06-10 [V] | Injection design patterns paper | DP |
| 2025-06-16 [V] | Willison, "The lethal trifecta" | SW |
| 2025-07 [U] | Chroma, "Context Rot" | CR |
| 2025-09 [S] | Anthropic posts on tools and on context engineering | A3, A4 |
| 2025-11-21 [S] | AWS Agentic AI Security Scoping Matrix | AM1 |
| 2025-12-09 [V] | OWASP Agentic Top 10; Threats and Mitigations v1.1 | OW3 |
| 2026-04 [S] | Anthropic, "Scaling Managed Agents" | A5 |
| 2026, about May [S] | AWS multi-tenant AgentCore blogs | MT1, MT2 |
| 2026-08 [V] | AgentCore Memory FGAC | MEM |

## 5. Misconceptions and gotchas

- **"More agents means better results."** Only for parallel, high-value work. Multi-agent costs about 15x chat tokens and fits coding poorly [V A2]. About a third of MAST failures come from coordination [V MA].
- **"Cognition says never use multi-agent."** It rules out designs that break its two principles and accepts subagents that only answer questions [V CG].
- **"Big context windows fix memory."** Context rot hits all models [V A3, CR].
- **"Guardrails stop prompt injection."** The Bedrock filter skips tool results and untagged input [V GR]. OWASP doubts fool-proof prevention exists [V OW2]. Willison calls 95% a failing grade [V SW].
- **"Prompt injection = jailbreak."** They are distinct problems [V SW].
- **"Human approval solves it."** Approvers get fatigued, UIs hide tool arguments, and ASI09 covers trust exploitation [V DP, IL, OW3].
- **"Pass the user's token downstream."** That is impersonation; token passthrough is forbidden. Use OBO exchange [V MCP, MT1].
- **"An approved MCP server is safe."** Rug pulls and shadowing work after approval; pin tools by hash [V IL].
- **"AgentCore Policy covers all tools."** It covers Gateway traffic only [V POL]. Tools embedded in the agent bypass it (analysis).
- **"Swarm and supervisor have fixed meanings."** They differ across LangGraph, LangSmith and Strands [S][U].
- **"More autonomy = less human work."** The work shifts to auditing [V AM1].
- **"A verifier agent fixes quality."** Verifiers are often superficial; verify at several levels [V MA].
- **"The Dec 2024 Anthropic post is unchanged."** It has been edited [V A1].
- **MAST category totals** in this file are my own sums; cite the per-mode values instead.

## 6. Likely CTO / SA questions

- **One agent or many?** One, with good tools and evals. Split when logic branches, tools overlap, or the work is parallel and read-heavy. Budget about 15x chat tokens. [V OA, A2]
- **Supervisor, swarm or graph?** A supervisor if one agent owns the user conversation, handoffs if a specialist takes over, a graph if the steps are known. [V OA, LC]
- **How do we stop cross-tenant leaks?** [V MT1, MT2, MEM]
  - Validate JWT tenant claims.
  - Give tools tenant-scoped credentials (TVM + ABAC).
  - Filter KB queries by tenant.
  - Namespace memory and enforce it with FGAC.
  - Enforce Cedar at the Gateway.
  - Run per-tenant output guardrails.
  - Never rely on the prompt.
- **Do Guardrails stop indirect injection?** Not in tool results. Break the trifecta, constrain actions, and keep secrets out of reach. [V GR, SW, A5]
- **Where do humans approve?** Before irreversible, financial or high-risk calls, and after repeated failures. In Strands, use a BeforeToolCallEvent interrupt. [V OA, STI]
- **Can we use third-party MCP servers?** Only vetted, pinned servers with visible descriptions, behind a Gateway with scoped OAuth and no token passthrough. [V IL, MCP]
- **How do we attribute cost per tenant?** Tagged Projects or inference profiles per tier; token logs per tenant. [V MT2; S]
- **How do we evaluate?** About 20 real queries, an LLM judge with a rubric, human review and end-state checks. [V A2]
- **Why does it loop or stop early?** Check MAST FM-1.3, FM-1.5 and FM-3.1. Add max turns, completion criteria and an objective-level verifier. [V MA]
- **What about tasks longer than the context window?** Compaction, notes, subagents and a durable session log. [V A3, A5]

## 7. Visual and animation ideas (steps in order)

1. **Pattern gallery:** chain with gates -> router (3 lanes) -> sectioning then voting -> orchestrator spawning N workers -> evaluator loop with counter -> agent loop with max-turns stop.
2. **One task, three architectures** ("refund + order lookup"): supervisor hub -> baton handoffs -> fixed DAG, with LangChain call counts overlaid.
3. **Token meter:** chat 1x -> agent 4x -> multi-agent 15x -> "+90.2%" -> "tokens explain 80%".
4. **Context window:** the window fills and a recall gauge drops -> compaction shrinks it -> notes move to a file -> a subagent returns a 1-2K summary.
5. **Injection, hop by hop:**
   1. A hidden instruction sits in an email.
   2. It arrives as a tool result, and the Bedrock filter skips it.
   3. The model proposes send_email(attacker).
   4. The call is blocked by a quarantined LLM or schema, a Cedar deny, a Strands interrupt, the egress allowlist and a scoped OBO token.
6. **Trifecta Venn:** three circles light up and an exfiltration arrow appears; remove one circle and the arrow vanishes.
7. **MAST heat map:** 14 cells sized by share; click a cell for an example.
8. **Scope ladder:** the calendar agent climbs Scopes 1-4 while controls light up across the 6 dimensions; the human's role slides from approve to audit.
9. **Tenant trace:** JWT -> Runtime authorizer -> microVM -> Gateway headers -> Cedar -> TVM tags -> LeadingKeys -> memory namespace -> OTel baggage -> cost log.
10. **Rug pull:** an approved tool card mutates -> the hash check flashes red -> a shadow arrow reroutes send_email.

## 8. Further reading

All primary sources; keys resolve to the table at the top.

- **Patterns:** A1-A5, CG, OA, LC, PG1
- **Failures:** MA, CR
- **Security:** OW1-OW3, AM1, AM2, SW, DP, IL, MCP
- **Features:** GR, POL, STI
- **Multi-tenant:** MT1, MT2, MEM, PG2

## 9. Open questions and unverified items

- **OWASP naming.** T1-T15 threat names [U]; check the Threats and Mitigations v1.1 PDF. The official ASI02 title is also unclear: "Tool Misuse" (blog) vs "Tool Misuse and Exploitation" (press release).
- **Exact dates not shown on the pages** [U]: Anthropic research, tools and context posts; OpenAI guide; Chroma; AWS GenAI matrix; OWASP LLM 2025. The Agentic matrix and multi-tenant blog dates are [S].
- **Old LangGraph taxonomy** [U]: the page redirects.
- **Strands** multi-agent primitives and guardrail integration [U].
- **ApplyGuardrail on tool outputs** as a workaround [U].
- **MAST** list of 7 frameworks and the authors' affiliation [U].
- **Bedrock cost-attribution details** come from search snippets only [S].
- **Not read** [U]: Anthropic's "Effective harnesses for long-running agents" and "Demystifying evals". Needed for L400.
- **AWS egress controls for agents** (VPC, proxies, Runtime network modes) [U].
