/* Day 3 glossary and acronym additions (loaded on every page). */
Object.assign(GLOSS, {
  multiagent:{t:'Multi-agent system', d:'Several agents (each a model with tools in a loop) working on one task, with a supervisor, handoffs or a graph deciding who acts next. Anthropic measured about 15x the tokens of chat.', s:'d3s1'},
  onewriter:{t:'Single-writer rule', d:'Fan out work that gathers information (research, review) to several agents, but keep one agent that makes decisions and changes state, so actions do not conflict.', s:'d3s1'},
  promptchain:{t:'Prompt chaining', d:'A workflow pattern: fixed, ordered model calls where each works on the previous output, with checks in code (gates) between steps.', s:'d3s2'},
  patroute:{t:'Routing (pattern)', d:'A workflow pattern: classify the input once, then send it to the specialist prompt or model that handles that category.', s:'d3s2'},
  patpar:{t:'Parallelization (pattern)', d:'A workflow pattern with two forms: sectioning runs independent sub-tasks at once; voting runs the same task several times and combines the answers.', s:'d3s2'},
  orchworker:{t:'Orchestrator-workers', d:'A lead model decides the sub-tasks at run time and delegates them to workers, then combines the results. The shape of most multi-agent systems.', s:'d3s2'},
  evalopt:{t:'Evaluator-optimizer', d:'One call generates, another critiques against written criteria, and the loop repeats until it passes or a round cap is hit.', s:'d3s2'},
  supervisor:{t:'Supervisor', d:'An agent that owns the user conversation and calls specialist agents as tools, choosing which one to call on each turn. OpenAI calls it the manager pattern.', s:'d3s3'},
  handoff:{t:'Handoff', d:'One agent passes control of the task (and some context) to another agent, which then continues and may answer the user itself. Strands Swarm and LangChain handoffs work this way.', s:'d3s3'},
  agentastool:{t:'Agent as a tool', d:'A specialist agent wrapped as a tool of another agent. In Strands: pass the Agent in tools=[...] or use .as_tool(); it runs its own loop in a clean context.', s:'d3s4'},
  swarm:{t:'Swarm (Strands)', d:'A pool of agents that hand off to each other with an injected handoff_to_agent tool and a shared context. Python defaults: 20 handoffs, 20 iterations, 900 s, 300 s per node.', s:'d3s5'},
  pingpong:{t:'Repetitive handoff detection', d:'Stops a swarm when the last N agents include fewer than M different ones (two agents bouncing a task). Off by default in Strands; set both window and minimum.', s:'d3s5'},
  sgraph:{t:'Graph (Strands)', d:'Agents or code as nodes joined by edges you define, with conditions, parallel branches and capped cycles. Python joins fire on any parent; TypeScript waits for all.', s:'d3s6'},
  condedge:{t:'Conditional edge', d:'A graph edge with a function that decides at run time whether to follow it, reading node results or (Python) invocation_state.', s:'d3s6'},
  mast:{t:'MAST', d:'Multi-Agent System failure Taxonomy: 14 failure modes in 3 categories (design, inter-agent misalignment, verification) from 1,642 traces across 7 frameworks.', s:'d3s8'},
  ctxcompact:{t:'Compaction', d:'Summarizing a long conversation so the agent can continue in a fresh context window, keeping the summary and the most recent items. Clearing old tool results is the lightest form.', s:'d3s9'},
  durableexec:{t:'Durable execution', d:'Running a workflow so that completed steps are checkpointed; after a failure the code replays and skips finished steps, and waits can last days without compute. Lambda durable functions, Step Functions.', s:'d3s9'},
  tasktoken:{t:'Task token (Step Functions)', d:'A token a waiting Step Functions task sends out with .waitForTaskToken; the workflow continues when someone returns it with SendTaskSuccess or SendTaskFailure.', s:'d3s9'},
  detgate:{t:'Deterministic gate', d:'A check in code (a tool precondition, a hook, a policy, a graph node) that blocks an action unless a condition holds, every time, whatever the model decided.', s:'d3s10'},
  escalation:{t:'Escalation criteria', d:'Written rules for when an agent stops and hands a case to a person: the customer asks, a policy exception, repeated failure, or a high-risk or irreversible action.', s:'d3s10'}
});
ABBR_EXTRA.push({
  'HITL':'Human in the loop - a person approves or decides at a defined point in an automated or agent workflow.',
  'ASL':'Amazon States Language - the JSON language that defines AWS Step Functions state machines.',
  'BrowseComp':'A benchmark that tests whether browsing agents can find hard-to-locate information on the web (used in Anthropic\'s analysis).'
});
