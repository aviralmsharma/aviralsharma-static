# 11 - Day 3 fact check (multi-agent systems), read on primary sources 2026-12-22

Tags: [V] read today on the primary source; [U] could not verify (left out of the page or labelled).
Everything else Day 3 uses comes from research/03, 06, 05, 08, 09, 10a, 10b (already [V] there).

## 1. Strands multi-agent pages (strandsagents.com, docs index.md pages)

### Swarm - https://strandsagents.com/docs/user-guide/sdk/multi-agent/swarm/index.md [V]
- Python defaults table: entry_point None (first agent), max_handoffs 20, max_iterations 20, execution_timeout 900.0 (15 min), node_timeout 300.0 (5 min), repetitive_handoff_detection_window 0 (disabled), repetitive_handoff_min_unique_agents 0 (disabled). The docs example sets window 8 / min unique 3 ("There must be >= 3 unique agents in the last 8 handoffs").
- TS: `new Swarm({nodes, start, maxSteps, ...})`; maxSteps, timeout (ms), nodeTimeout (ms) default Infinity; repetitiveHandoffDetectionWindow / MinUniqueAgents default 0; per-node `timeout` on AgentNodeOptions overrides nodeTimeout. One-time warning if neither maxSteps nor timeout is set. Detection only fires once the window is full, so maxSteps must exceed the window.
- Python injects `handoff_to_agent(agent_name, message, context)`. TS routes by structured output `{agentId, message, context}`; omitting agentId ends the swarm.
- Python SharedContext is mutable key-value shared by all agents; TS passes context as a serialized JSON text block (no cross-agent mutable state).
- Python node input = original task + node history chain + shared knowledge + other agents' names/descriptions (formatted context example on the page).
- Python separate max_handoffs and max_iterations; TS one maxSteps counting all executions including the start agent.
- Exceeding maxSteps throws in TS; Python returns FAILED. Repetitive-handoff detection is a soft limit (FAILED with reason).
- Python's detection window is restored across interrupt/resume; TS's resets on every resume.
- Cancelled node: CANCELLED in TS, FAILED in Python.
- Streaming events (Python): multiagent_node_start, multiagent_node_stream, multiagent_handoff (from_node_ids, to_node_ids), multiagent_result. Result: status, node_history, results, execution_count, execution_time (ms), accumulated_usage.
- Best practice on the page: "Enable repetitive handoff detection".

### Graph - https://strandsagents.com/docs/user-guide/sdk/multi-agent/graph/index.md [V]
- Acyclic and cyclic topologies; nodes can be agents, custom nodes (MultiAgentBase subclass in Python, Node in TS), nested Graph or Swarm, A2AAgent.
- Python: GraphBuilder add_node / add_edge(condition=fn) / set_entry_point (optional, auto-detected) / set_execution_timeout / build. Cycle limits (the open [U] in research/03 is now closed): `builder.set_max_node_executions(10)`, `builder.set_execution_timeout(300)`, `builder.reset_on_revisit(True)`. A loop gives the entry node an incoming edge, so set_entry_point explicitly.
- TS: `new Graph({nodes, edges:[['a','b'] | {source, target, handler}], sources, maxSteps})`.
- Conditions can take `invocation_state` (Python only, EdgeConditionWithContext); persisted across interrupt/resume.
- "In Python, the default behavior is OR semantics: a target node fires when any incoming edge's source completes ... In other SDKs, AND semantics are the default." Docs give an `all_dependencies_complete([...])` condition factory for AND in Python.
- Scheduling: Python runs discrete batches and waits for the whole batch before scheduling the next; TS launches nodes as they become ready, up to maxConcurrency.
- Node state: Python accumulates agent state across revisits unless reset_on_revisit; TS agent nodes are stateless by default (preserveContext: true to accumulate).
- Errors: Python node failures throw (fail fast) while orchestrator limits return FAILED; TS the inverse (node failure = FAILED, parallel paths continue; maxSteps throws).
- Input propagation: entry nodes get the task; dependent nodes get the task plus outputs of completed dependencies.
- Result (Python): status, execution_order, results, total_nodes, completed_nodes, failed_nodes, execution_time, accumulated_usage. Stream events include multiagent_node_stop.
- Vended `graph` tool: runs an acyclic graph supplied in the agent's tool call; use the SDK API for conditional edges or cycles.

### Agents as tools - https://strandsagents.com/docs/user-guide/sdk/multi-agent/agents-as-tools/index.md [V]
- Three ways: pass the Agent in `tools=[...]` (becomes a tool with one `input` string parameter returning the agent's text), `.as_tool(name=, description=, ...)`, or a custom `@tool` that builds and calls an agent.
- Context: by default both direct passing and as_tool() reset the sub-agent's conversation between invocations; `as_tool(preserve_context=True)` keeps it. With preserve_context False the orchestrator stores an interrupted sub-agent turn (resumable after restart); with True the sub-agent needs its own session manager.
- Invocation state: the sub-agent receives the orchestrator's invocation_state. Python gets a copy without SDK keys (its top-level writes stay in the sub-agent); TS and Rust share it.
- Delegation: `.as_tool(delegate=True)` returns the specialist's response directly to the user, skipping the orchestrator's extra model round trip. Limits: a delegated tool must be called alone in its turn (the SDK cancels the batch otherwise); not supported with stateful (server-side conversation) models.
- Specialists set `callback_handler=None` so only the orchestrator prints.
- Remote agents via A2AAgent as a tool.

### Choose a multi-agent pattern - https://strandsagents.com/docs/user-guide/sdk/multi-agent/multi-agent-patterns/index.md [V]
- "Most tasks do not" need more than one agent. Reach for a second agent only when one prompt is doing too much, you need isolated context, or you want independent iteration.
- Comparison table: agents as tools (orchestrator LLM picks), workflow in your code (application calls agents in order), Graph (fixed edges, parallel, conditional, cycles), Swarm (handoffs). State sharing: Graph shared state object; Swarm shared context; workflow passes results in code.
- Error handling: a conditional edge can route on a node's returned verdict, but an execution error is never routed to another node; timeouts end the run.
- Supervised orchestrator example (Python): `BeforeNodeCallEvent` hook logs each handoff, raises `event.interrupt(...)` before a gated node, sets `event.cancel_node = "reason"` to deny (graph call raises RuntimeError, run ends FAILED); `builder.set_node_timeout(60)`, `builder.set_execution_timeout(300)`, `builder.set_hook_providers([...])`; resume loop `while result.status == Status.INTERRUPTED`. Execution timeout is checked before each batch, so it does not stop a node already running.
- Shared state: Python `invocation_state` reaches every agent, tools (ToolContext) and tool hooks, never the model. TS `invocationState` shared by reference plus MultiAgentState `app` StateStore.
- Rust: agents as tools and code workflows only; no Graph or Swarm.

### Workflow - https://strandsagents.com/docs/user-guide/sdk/multi-agent/workflow/index.md [V]
- "Workflow" in Strands is a pattern in your own code: call agents in a fixed order and pass each result on (researcher -> analyst -> writer example). Use Graph for parallel branches or conditional edges; the vended graph tool when an agent should construct the graph.

## 2. Durable execution on AWS

### Lambda durable functions - https://docs.aws.amazon.com/lambda/latest/dg/durable-functions.html [V]
- Executions up to one year; checkpoints plus replay ("re-executing from the beginning while skipping completed work"). Steps (retries, progress tracking) and waits (no compute charge while suspended).
- SDK languages listed: JavaScript, TypeScript, Python, Java, Go, Rust, C# (.NET).
- Page compares with Step Functions: durable functions run inside Lambda with ordinary code; Step Functions is a standalone service with a graph-based DSL and 220+ native integrations.

### Durable Execution SDK - https://docs.aws.amazon.com/durable-execution/ and .../sdk-reference/operations/callback/ [V]
- Python README (https://raw.githubusercontent.com/aws/aws-durable-execution-sdk-python/main/README.md): `pip install aws-durable-execution-sdk-python`; `@durable_execution` handler with `DurableContext`; `@durable_step`; `context.step(fn(args), name=...)`; `context.wait(duration=Duration.from_seconds(5), name=...)`.
- Callback page: `context.create_callback(name=...)` returns `callback.callback_id` and `callback.result()`; `context.wait_for_callback(submitter=submit, name=...)` where `submit(callback_id, ctx)` sends the id out. External systems answer with the Lambda APIs `SendDurableExecutionCallbackSuccess` / `SendDurableExecutionCallbackFailure`; the function does not incur compute charges while suspended; a new invocation resumes it.

### Step Functions callback with task token - https://docs.aws.amazon.com/step-functions/latest/dg/connect-to-resource.html [V]
- `.waitForTaskToken` suffix on the Resource; pass `"TaskToken.$": "$$.Task.Token"`; the external process returns it with `SendTaskSuccess` / `SendTaskFailure`. A waiting task can wait until the execution reaches the one-year quota; set `HeartbeatSeconds` to avoid stuck executions. Tokens must come back from principals in the same account. Standard workflows only (Express supports Request Response only).
- The optimized integrations table lists Amazon Bedrock AgentCore with Request Response only (no .sync, no .waitForTaskToken), and Amazon Bedrock with all three patterns.

### Not verified today [U]
- Temporal and Temporal Cloud agent integrations (left out of the page except as "other durable engines exist").
- Exact AgentCore Runtime async-task API names (Day 5 teaches Runtime; Day 3 keeps to the [V] facts in research/08: microVM sessions up to 8 h, idle 15 min, HealthyBusy ping status, Instances up to 14 days).

## 3. Anthropic engineering posts

### "How we built our multi-agent research system" - https://www.anthropic.com/engineering/multi-agent-research-system [V re-read]
- Opus 4 lead + Sonnet 4 subagents beat single-agent Opus 4 by 90.2% on the internal research eval; best on breadth-first queries (S&P 500 IT board members example).
- Three factors explain 95% of BrowseComp variance; token usage alone 80%; the others are number of tool calls and model choice. Upgrading to Sonnet 4 beat doubling the token budget on Sonnet 3.7.
- Agents ~4x chat tokens, multi-agent ~15x. Poor fit where agents share context or have many dependencies (most coding).
- Early failures: 50 subagents for simple queries, endless search for nonexistent sources, agents distracting each other with excessive updates; duplicated work from vague instructions (semiconductor example).
- Delegation: objective, output format, tool and source guidance, clear task boundaries. Effort scaling: 1 agent with 3-10 tool calls; 2-4 subagents with 10-15 calls each; more than 10 subagents for complex research.
- Lead spins up 3-5 subagents in parallel; subagents use 3+ tools in parallel; research time cut by up to 90%.
- Tool-testing agent rewrote tool descriptions: 40% less task completion time.
- Extended thinking for the lead's plan; interleaved thinking in subagents after tool results.
- Evals: start with about 20 queries (30% -> 80% from a prompt tweak); one LLM-judge call with a rubric (factual accuracy, citation accuracy, completeness, source quality, tool efficiency) scoring 0.0-1.0 plus pass/fail; human testers found content-farm bias. End-state evaluation for agents that mutate state.
- Production: resume from where the error occurred (not restart), retry logic and regular checkpoints; full tracing; rainbow deployments; synchronous subagents are a bottleneck; long-horizon: summarize phases into external memory, spawn fresh subagents with clean contexts; subagents write artifacts to a filesystem and pass lightweight references (avoid the "game of telephone").
- Not found in the text version: a named citation agent (if it exists, it is only in the post's diagrams, which the fetch does not include). Day 3 does not name one; it only cites the rubric's "citation accuracy" criterion. [U]

### "Effective harnesses for long-running agents" - https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents [V] (was [U] in research/06)
- Problem: each new session starts with no memory; compaction alone is not enough (Opus 4.5 on the Agent SDK still fell short on "build a clone of claude.ai").
- Two failure patterns: trying to one-shot the app and running out of context mid-feature; a later session seeing progress and declaring the job done.
- Fix: an initializer agent (first session) writes init.sh, a claude-progress.txt log and an initial git commit, plus a JSON feature list (over 200 features, all marked failing; agents may only flip a passes field). Each later coding agent works on one feature, commits with descriptive messages, updates the progress file, and tests end to end (browser automation) before marking a feature done. JSON chosen because the model is less likely to overwrite it than Markdown.
- Session start routine: pwd, read git log and progress file, read the feature list, pick the highest-priority unfinished feature, run init.sh and a basic end-to-end test first.

## 4. Claude Code and Agent SDK enforcement (for the Claude lens section)

### Claude Code hooks guide - https://code.claude.com/docs/en/hooks-guide [V]
- Hooks give "deterministic control": certain actions always happen rather than relying on the LLM to choose to run them. Prompt-based and agent-based hooks exist for judgment calls (agent hooks experimental).
- Because `if` filtering on Bash is best-effort, the guide says to use the permission system, not a hook, to enforce an allow or deny.

### Agent SDK hooks - https://code.claude.com/docs/en/agent-sdk/hooks [V]
- Python: `ClaudeAgentOptions(hooks={"PreToolUse": [HookMatcher(matcher="Write|Edit", hooks=[cb])]})`; callback `async def cb(input_data, tool_use_id, context)` returns `{"hookSpecificOutput": {"hookEventName": ..., "permissionDecision": "deny", "permissionDecisionReason": "..."}}`; `{}` = no opinion.
- When several PreToolUse hooks disagree: deny > defer > ask > allow (most restrictive wins). Matching hooks run in parallel.
- Fail-open by default: if a callback throws or returns invalid output, the action goes ahead (a crashing PreToolUse guard lets the call reach the normal permission flow). `on_failure="block"` (TS `onFailure: "block"`) blocks instead; needs Python Agent SDK v0.2.177+ or TS v0.3.317+.
- MCP tools match as `mcp__<server>__<action>`.

### Strands hooks - https://strandsagents.com/docs/user-guide/sdk/agents/hooks/index.md [V]
- Python `BeforeToolCallEvent` exposes `event.invocation_state` (example reads user_id, session_id, a DB connection); TS `event.invocationState`. Multi-agent hook events (Python) expose `source`, `node_id`, `invocation_state`.

## 5. Videos used (all Y [V] in research/07, not re-checked)
- GDm_uH6VxPY "AI agent design patterns" Google Cloud Tech 8:21
- 4nZl32FwU-o "Conceptual Guide: Multi Agent Architectures" LangChain 8:58 (API details dated)
- _QcD5KBe3ZQ "Multi-Agent Patterns: Agents as Tools" AWS Developers 5:04
- yG-5rIJoh_8 "Multi-Agent Patterns: Agent Swarms" AWS Developers 5:56
- jDeV2V5fJUQ "Multi-Agent Patterns: Graph Workflows" AWS Developers 5:20
- RQfW7eQsXqk "AWS re:Invent 2025 - Using Strands Agents to build autonomous, self-improving AI agents (AIM426)" AWS Events 1:02:26

## 6. Left out or labelled
- CCAR-F weights and scenario list remain [S] (research/09); the page says "per the published exam guide summaries" and does not quote task statements.
- LangChain call counts are LangChain's own benchmark numbers for its example tasks; the page labels them so and uses an illustrative trace for the refund example.
- The MAST examples in the "spot the bug" widget are invented teaching traces mapped to the paper's mode definitions; the shares come from the paper (research/06).

## Added 2026-12-22 (enrichment pass)

- Lambda durable functions managed runtimes: Python, Node.js, Java and C#/.NET only (Go via SDK per research; no Rust). [V] https://docs.aws.amazon.com/lambda/latest/dg/durable-supported-runtimes.html - corrected d3s9 table and anims.js.
