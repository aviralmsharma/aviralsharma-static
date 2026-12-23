/* ===================== COMMON (every page) ===================== */
var LS_KEY = 'acm-guide-v1';
var BUILT = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];   /* pages that exist; links to the others are disabled */
var CORE_DAYS = 8;   /* entries 9+ are deep-dive pages (x = letter) outside the 8-day path */
function dayLink(d){ return BUILT.indexOf(d.n) >= 0 ? d.file : '#'; }
function dayName(d){ return d.x ? 'Deep dive ' + d.x : 'Day ' + d.n; }
function dayTag(d){ return d.x ? d.x : 'D' + d.n; }
var ASOF = '2026-12-21';
/* One registry for all 8 days: the hub and every day page read it, so titles, minutes and progress agree everywhere. */
var DAYS = [
 {n:1, t:'Agents and the model layer', file:'day1.html', secs:[
  {id:'d1s0', t:'Start here', lv:'lt', min:6},
  {id:'d1s1', t:'What an agent is', lv:'l100', min:12},
  {id:'d1s2', t:'Tokens, context and cost basics', lv:'l100', min:12},
  {id:'d1s3', t:'Tool use on Bedrock', lv:'l200', min:16},
  {id:'d1s4', t:'Bedrock endpoints and APIs', lv:'l200', min:14},
  {id:'d1s5', t:'Model IDs, profiles, quotas', lv:'l200', min:14},
  {id:'d1s6', t:'The model catalog for agents', lv:'l200', min:18},
  {id:'d1s7', t:'Beyond Bedrock: other providers', lv:'l200', min:10},
  {id:'d1s8', t:'Models for multi-agent roles', lv:'l300', min:12},
  {id:'d1s9', t:'Prompt caching and token levers', lv:'l300', min:12},
  {id:'d1s10', t:'The Claude Messages API', lv:'l200', min:12},
  {id:'d1cp', t:'Day 1 checkpoint', lv:'cp', min:8}]},
 {n:2, t:'Strands Agents and the Claude harnesses', file:'day2.html', secs:[
  {id:'d2s1', t:'Strands in one picture', lv:'l100', min:10},
  {id:'d2s2', t:'The agent loop and a first agent', lv:'l200', min:14},
  {id:'d2s3', t:'Tools', lv:'l200', min:14},
  {id:'d2s4', t:'Model providers in Strands', lv:'l200', min:10},
  {id:'d2s5', t:'Context, conversation, sessions', lv:'l300', min:14},
  {id:'d2s6', t:'Hooks, interrupts, approval', lv:'l300', min:14},
  {id:'d2s7', t:'Streaming, structured output, telemetry', lv:'l300', min:10},
  {id:'d2s8', t:'Three things called harness', lv:'l200', min:8},
  {id:'d2s9', t:'Voice agents with BidiAgent', lv:'l300', min:8},
  {id:'d2s10', t:'Strands and the other frameworks', lv:'l300', min:14},
  {id:'d2s11', t:'Claude Code and the Agent SDK', lv:'l300', min:16},
  {id:'d2cp', t:'Day 2 checkpoint', lv:'cp', min:8}]},
 {n:3, t:'Multi-agent systems: patterns and failure modes', file:'day3.html', secs:[
  {id:'d3s1', t:'One agent or many?', lv:'l200', min:12},
  {id:'d3s2', t:'Workflow patterns', lv:'l200', min:14},
  {id:'d3s3', t:'Multi-agent architectures', lv:'l300', min:14},
  {id:'d3s4', t:'Strands: agents as tools', lv:'l300', min:10},
  {id:'d3s5', t:'Strands: Swarm', lv:'l300', min:12},
  {id:'d3s6', t:'Strands: Graph and Workflow', lv:'l300', min:14},
  {id:'d3s7', t:'Case study: a research system', lv:'l400', min:12},
  {id:'d3s8', t:'Why multi-agent systems fail', lv:'l400', min:14},
  {id:'d3s9', t:'Long-running and durable agents', lv:'l400', min:10},
  {id:'d3s10', t:'Enforce it in code, not the prompt', lv:'l300', min:10},
  {id:'d3cp', t:'Day 3 checkpoint', lv:'cp', min:8}]},
 {n:4, t:'Protocols and tool design', file:'day4.html', secs:[
  {id:'d4s1', t:'The protocol map', lv:'l100', min:8},
  {id:'d4s2', t:'MCP fundamentals', lv:'l200', min:14},
  {id:'d4s3', t:'MCP 2026-07-28: stateless MCP', lv:'l300', min:14},
  {id:'d4s4', t:'MCP authorization and security', lv:'l400', min:16},
  {id:'d4s5', t:'A2A 1.0', lv:'l300', min:16},
  {id:'d4s6', t:'A2A vs MCP, A2A on AWS', lv:'l300', min:10},
  {id:'d4s7', t:'AG-UI and agent frontends', lv:'l300', min:10},
  {id:'d4s8', t:'Agent Skills and AGENTS.md', lv:'l200', min:8},
  {id:'d4s9', t:'Agent payment protocols', lv:'l300', min:10},
  {id:'d4s10', t:'Designing tools agents use well', lv:'l300', min:12},
  {id:'d4cp', t:'Day 4 checkpoint', lv:'cp', min:8}]},
 {n:5, t:'AgentCore I: platform, Harness, Runtime, tools', file:'day5.html', secs:[
  {id:'d5s1', t:'AgentCore in one picture', lv:'l100', min:12},
  {id:'d5s2', t:'AgentCore Harness', lv:'l200', min:14},
  {id:'d5s3', t:'Runtime: how a session works', lv:'l300', min:16},
  {id:'d5s4', t:'Runtime: protocols and contracts', lv:'l300', min:12},
  {id:'d5s5', t:'Runtime: V1 vs V2, CPU, Instances', lv:'l400', min:14},
  {id:'d5s6', t:'Runtime: deploy, version, secure', lv:'l300', min:14},
  {id:'d5s7', t:'Code Interpreter and Browser', lv:'l200', min:12},
  {id:'d5s8', t:'How AgentCore is priced', lv:'l300', min:12},
  {id:'d5cp', t:'Day 5 checkpoint', lv:'cp', min:8}]},
 {n:6, t:'AgentCore II: Gateway, Identity, Policy, Memory', file:'day6.html', secs:[
  {id:'d6s1', t:'Gateway: one front door', lv:'l200', min:14},
  {id:'d6s2', t:'Gateway auth, interceptors, limits', lv:'l300', min:12},
  {id:'d6s3', t:'Identity: acting for a user', lv:'l400', min:18},
  {id:'d6s4', t:'Policy: control of tool calls', lv:'l400', min:16},
  {id:'d6s4g', t:'AWS Greenlight for Agents', lv:'l400', min:8},
  {id:'d6s5', t:'Memory', lv:'l300', min:16},
  {id:'d6s6', t:'Knowledge: memory vs RAG', lv:'l200', min:10},
  {id:'d6s7', t:'AWS Agent Registry', lv:'l300', min:10},
  {id:'d6s8', t:'AgentCore Payments', lv:'l300', min:10},
  {id:'d6s9', t:'Putting the platform together', lv:'l300', min:10},
  {id:'d6cp', t:'Day 6 checkpoint', lv:'cp', min:8}]},
 {n:7, t:'Production: observability, evaluation, security, cost', file:'day7.html', secs:[
  {id:'d7s1', t:'Observability for agents', lv:'l300', min:14},
  {id:'d7s2', t:'Evaluating agents', lv:'l400', min:16},
  {id:'d7s3', t:'Threat catalog for agents', lv:'l300', min:14},
  {id:'d7s4', t:'Defending agents hop by hop', lv:'l400', min:16},
  {id:'d7s5', t:'Autonomy and governance', lv:'l300', min:10},
  {id:'d7s6', t:'Multi-tenant agents for SaaS', lv:'l400', min:16},
  {id:'d7s7', t:'Cost engineering', lv:'l400', min:14},
  {id:'d7s8', t:'Reliability and operations', lv:'l300', min:12},
  {id:'d7cp', t:'Day 7 checkpoint', lv:'cp', min:8}]},
 {n:8, t:'Architectures, business value, capstone', file:'day8.html', secs:[
  {id:'d8s1', t:'Architecture explorer', lv:'l300', min:18},
  {id:'d8s2', t:'Customer support agents', lv:'l300', min:12},
  {id:'d8s3', t:'Deep research agent', lv:'l300', min:10},
  {id:'d8s4', t:'Coding and DevOps agents', lv:'l300', min:10},
  {id:'d8s5', t:'Data analyst and voice agents', lv:'l300', min:12},
  {id:'d8s6', t:'Multi-tenant SaaS agent platform', lv:'l400', min:12},
  {id:'d8s7', t:'Competitive landscape', lv:'l300', min:14},
  {id:'d8s8', t:'Customer stories and programs', lv:'l200', min:8},
  {id:'d8s9', t:'Discovery and design review', lv:'l300', min:10},
  {id:'d8s10', t:'Structured extraction pipeline', lv:'l300', min:10},
  {id:'d8s11', t:'Business value (AIB-C01 lens)', lv:'l200', min:14},
  {id:'d8s12', t:'Capstone: design it yourself', lv:'l400', min:20}]},
 /* ---------- deep dives (optional pages after the 8 days) ---------- */
 {n:9, x:'A', t:'Model atlas: closed and open weight', file:'day9.html', secs:[
  {id:'d9s1', t:'How to read a model', lv:'l100', min:10},
  {id:'d9s2', t:'Anthropic Claude', lv:'l200', min:12},
  {id:'d9s3', t:'OpenAI: GPT and gpt-oss', lv:'l200', min:12},
  {id:'d9s4', t:'Google Gemini and Gemma', lv:'l200', min:10},
  {id:'d9s5', t:'Amazon Nova and Ergo', lv:'l200', min:12},
  {id:'d9s6', t:'Open weight: Llama, DeepSeek, Qwen, Kimi, Mistral', lv:'l300', min:16},
  {id:'d9s7', t:'Where each model runs', lv:'l300', min:12},
  {id:'d9s8', t:'Picking models for agent roles', lv:'l300', min:12},
  {id:'d9s9', t:'Lifecycle, end of life, migration', lv:'l300', min:8},
  {id:'d9cp', t:'Deep dive A checkpoint', lv:'cp', min:8}]},
 {n:10, x:'B', t:'Platform map: AWS and the alternatives', file:'day10.html', secs:[
  {id:'d10s1', t:'Why a mental map', lv:'l100', min:8},
  {id:'d10s2', t:'The layers to compare', lv:'l200', min:12},
  {id:'d10s3', t:'Microsoft Azure AI Foundry', lv:'l200', min:12},
  {id:'d10s4', t:'Google Cloud agent platform', lv:'l200', min:12},
  {id:'d10s5', t:'Databricks', lv:'l300', min:14},
  {id:'d10s6', t:'Snowflake', lv:'l300', min:10},
  {id:'d10s7', t:'OpenAI and Anthropic as platforms', lv:'l300', min:12},
  {id:'d10s8', t:'SaaS agent platforms', lv:'l200', min:8},
  {id:'d10s9', t:'Handling the comparison conversation', lv:'l300', min:12},
  {id:'d10cp', t:'Deep dive B checkpoint', lv:'cp', min:8}]},
 {n:11, x:'C', t:'Data for agents: storage, residency, privacy, guardrails', file:'day11.html', secs:[
  {id:'d11s1', t:'What data an agent touches', lv:'l100', min:8},
  {id:'d11s2', t:'Vector stores on AWS', lv:'l300', min:16},
  {id:'d11s3', t:'Operational databases for agents', lv:'l200', min:12},
  {id:'d11s4', t:'Where inference runs: Region, geo, global', lv:'l300', min:12},
  {id:'d11s5', t:'Data protection on Bedrock and AgentCore', lv:'l300', min:14},
  {id:'d11s6', t:'Privacy, PII and compliance', lv:'l300', min:12},
  {id:'d11s7', t:'Bedrock Guardrails in depth', lv:'l300', min:16},
  {id:'d11s8', t:'Guardrails beyond Bedrock', lv:'l300', min:8},
  {id:'d11cp', t:'Deep dive C checkpoint', lv:'cp', min:8}]},
 {n:12, x:'D', t:'Gateways, routers, caching and cost', file:'day12.html', secs:[
  {id:'d12s1', t:'Why a model gateway', lv:'l100', min:8},
  {id:'d12s2', t:'AWS gateways and routing', lv:'l300', min:14},
  {id:'d12s3', t:'LiteLLM, OpenRouter, Portkey and others', lv:'l300', min:14},
  {id:'d12s4', t:'Enterprise gateways: Kong, Envoy, Claude Apps Gateway', lv:'l300', min:12},
  {id:'d12s5', t:'Prompt caching in depth', lv:'l300', min:14},
  {id:'d12s6', t:'Prompt and token optimization', lv:'l300', min:12},
  {id:'d12s7', t:'Cost control and attribution', lv:'l300', min:12},
  {id:'d12s8', t:'OpenTelemetry and CloudWatch for model traffic', lv:'l300', min:14},
  {id:'d12cp', t:'Deep dive D checkpoint', lv:'cp', min:8}]},
 {n:13, x:'E', t:'AI-assisted development: Kiro, Claude Code, Cursor', file:'day13.html', secs:[
  {id:'d13s1', t:'The AI coding tool landscape', lv:'l100', min:10},
  {id:'d13s2', t:'Kiro: specs, steering, hooks', lv:'l200', min:16},
  {id:'d13s3', t:'Kiro CLI, agents and MCP', lv:'l200', min:10},
  {id:'d13s4', t:'Claude Code workflows', lv:'l300', min:12},
  {id:'d13s5', t:'Cursor', lv:'l200', min:10},
  {id:'d13s6', t:'OpenAI Codex and GitHub Copilot', lv:'l200', min:12},
  {id:'d13s7', t:'Running coding agents on Bedrock', lv:'l300', min:12},
  {id:'d13s8', t:'Governing AI development in a team', lv:'l300', min:12},
  {id:'d13cp', t:'Deep dive E checkpoint', lv:'cp', min:8}]}
];
DAYS.forEach(function(d){ d.min = d.secs.reduce(function(a, s){ return a + s.min; }, 0); });
/* where a section lives: page file + anchor, so links work from any page */
var SECMAP = {};
DAYS.forEach(function(d){ d.secs.forEach(function(s){ SECMAP[s.id] = {day:d.n, file:d.file, t:s.t, lv:s.lv}; }); });
function secHref(id){ var m = SECMAP[id]; if (!m) return '#' + id; var here = (typeof PAGE !== 'undefined' && PAGE.day === m.day); return (here ? '' : m.file) + '#' + id; }
var EXAMS = {
  aip:{t:'AWS Certified Generative AI Developer - Professional', code:'AIP-C01', col:'#ff9900', w:[['FM integration, data, compliance',31],['Implementation and integration',26],['AI safety, security, governance',20],['Operational efficiency',12],['Testing, validation, troubleshooting',11]]},
  aib:{t:'AWS Certified AI Business Strategist', code:'AIB-C01', col:'#01a88d', w:[['AI fundamentals and literacy',24],['AI strategy and business value',28],['Governance and responsible AI',24],['Business readiness and transformation',24]]},
  cca:{t:'Claude Certified Architect - Foundations', code:'CCAR-F', col:'#d97757', w:[['Agentic architecture and orchestration',27],['Tool design and MCP integration',18],['Claude Code configuration and workflows',20],['Prompt engineering and structured output',20],['Context management and reliability',15]]}
};
