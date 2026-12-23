# Deep dive D (day12) - visuals spec for the VISUALS agent

Page: `day12.html`, `PAGE = {kind:"day", day:12, key:"d12"}`, `SECTIONS = DAYS[11].secs`. Content files are final; do not change their text except to fix a visual's placeholder. Facts for every visual are in `research/12d-gateways-cost.md` (and the seed `research/12d-gateway-seed.md`); use only those. Plain ASCII; no em or en dashes; use `->` or `&#8594;`. Helper names in `anims.js` must be prefixed `d12` (for example `d12pill`, `d12lane`). Diagrams use only `ic:` keys from AUTHORING section 4; anything else is an `ab:'ABC', col:'#hex'` tile.

Eight placeholders, in page order:

| # | id | Type | Section |
|---|---|---|---|
| 1 | `dg-d12gateway` | Arch diagram with a swappable slot | Why a model gateway |
| 2 | `a-d12route` | Anim (Anim from p4_engine) | AWS gateways and routing |
| 3 | `w-d12gwmatrix` | Widget (filterable matrix) | LiteLLM, OpenRouter, Portkey and others |
| 4 | `a-d12failover` | Anim | Enterprise gateways: Kong, Envoy, Claude Apps Gateway |
| 5 | `a-d12cache` | Anim | Prompt caching in depth |
| 6 | `a-d12trim` | Anim | Prompt and token optimization |
| 7 | `w-d12cost` | Widget (calculator) | Cost control and attribution |
| 8 | `a-d12trace` | Anim | OpenTelemetry and CloudWatch for model traffic |

Suggested `test_cfg.json`: `{"qsec": "d12s5", "term": "gateway"}` ("gateway" appears far more than 6 times). Day 2's `EXTRA[2]` shows the `test_extra.js` style: check that each of the 8 ids has rendered content, that the matrix filters change the visible row count, that the cost calculator total changes when an input changes, and that every slot option of `dg-d12gateway` renders.

---

## 1. `dg-d12gateway` - one picture, swap the gateway

Title: "Model gateway: apps -> gateway -> models". Canvas about 980 x 470.

Groups:
- `corp` (left, "Your users and apps"): nodes `users` (t "Developers"), `app` (t "Agent apps"), `client` (t "Claude Code").
- `cloud` "AWS Cloud" containing `account` "Your AWS account" containing `vpc` "VPC" (middle). The gateway node sits in the VPC, EXCEPT for hosted options (see slot) where the gateway node moves into an `ext` group "Gateway vendor (internet)" placed between corp and cloud, top middle.
- Right side inside the account: `bedrock` (t "Bedrock"), and a `region` box is not needed. Outside AWS on the far right, an `ext` group "Other providers" with `ab:'OAI', col:'#10a37f'` (t "OpenAI API") and `ab:'ANT', col:'#c96442'` (t "Anthropic API").
- Bottom row inside the account: `cloudwatch` (t "Metrics, logs"), `costexplorer` (t "Cost Explorer"), `cloudtrail` (t "Audit").
- Identity: `idc` or `ab:'IdP', col:'#7d8998'` (t "IdP (OIDC)") in the corp group.

Slot `gw` (node id `gw`, title "Gateway"): options and their node/tile and notes (one `notes[]` html line per option; keep each under 30 words):
- `acg` "AgentCore Gateway (inference targets)": `ic:'agentcore'`, inside the VPC group is fine (it is managed; draw it in the account, outside the VPC box; set group so it does not look self-hosted). Notes: "Managed by AWS. Routes by model name to Bedrock, OpenAI, Anthropic; fallback rules; TPM rate limits keyed on JWT claim or IAM principal. Not dollar budgets. Data processor for Bedrock models: AWS." Edges to Bedrock, OpenAI, Anthropic all present.
- `bgw` "Amazon Bedrock Gateway (gated preview)": `ic:'bedrock'` with label "Bedrock Gateway", in the account outside the VPC. Notes: "Gated preview. Okta, Entra ID or IAM sign-in; per-user and per-group model allow-lists and dollar budgets that stop requests before the model; one gateway across accounts." Edges only to Bedrock (dim the OpenAI and Anthropic tiles with `dim:true`).
- `lite` "LiteLLM (self-hosted)": `ab:'LLM', col:'#2d6be0'` t "LiteLLM proxy" inside the VPC, plus a small `aurora` node t "Postgres" next to it. Notes: "You run it on ECS or EKS with an IAM role to Bedrock. Budgets per key, user, team (HTTP 429). Calls to OpenAI or Anthropic APIs leave AWS: those providers become processors."
- `or` "OpenRouter (hosted)": `ab:'OR', col:'#6b7280'` in the `ext` vendor group. Notes: "Hosted: prompts leave your VPC to OpenRouter, then to a provider it selects. No inference markup; 5.5% fee on card credit purchases (FAQ, Dec 2026). No Bedrock quotas or CloudTrail for this traffic." Edge from gateway to Bedrock is dashed and labelled "BYOK only"; main edges go to the external providers.
- `kong` "Kong AI Gateway (Enterprise)": `ab:'KNG', col:'#003459'` inside the VPC (on ECS or EKS). Notes: "Your Kong data plane with Enterprise AI plugins: ai-proxy-advanced (SigV4 to Bedrock, semantic routing), cost-aware rate limits, semantic cache, prompt guard."
- `cag` "Claude Apps Gateway": `ab:'CAG', col:'#c96442'` inside the VPC plus `aurora` t "Postgres". Notes: "Anthropic's self-hosted gateway for Claude clients: OIDC user tokens only, ordered upstream failover, per-developer spend caps (429). No routing or caching." The `app` node (services) edge is marked `na`-style dim: services cannot use it (OIDC user tokens only).

Steps (edges numbered n=1..6; same for all options, labels change):
1. Users and apps sign in to the IdP (token edge, dashed).
2. Request to the gateway with the token and a model name (call edge).
3. Gateway checks the caller, the model allow-list and the budget/limit (self caption only; no edge needed or a short `via` loop).
4. Gateway calls the model with its own credentials (IAM role or provider key) (call edge to Bedrock or provider).
5. Response returns; the gateway records tokens and cost (log edge to cloudwatch).
6. Spend shows up in Cost Explorer and the audit trail (log edges to costexplorer and cloudtrail).

Label collisions: keep node labels to 2-3 words; give edge labels `lp:[x,y]` positions away from the vendor group border.

## 2. `a-d12route` - routing with fallback (AgentCore Gateway inference targets)

Stage: left a request card `model: "claude-sonnet"`; middle the gateway with a rule box; right three targets stacked: T1 "Bedrock us. profile", T2 "Bedrock global. profile", T3 "Anthropic API". Below: a small strip showing "first-byte timeout 3 s" and a circuit breaker icon (closed/open text).
Steps (8, with a Predict question at step 3):
1. Request arrives with `model: "claude-sonnet"`; the gateway matches `matchModels: ["claude-sonnet"]`.
2. Rule shows the ordered `routeToTarget` list: T1, T2, T3.
3. Predict: "T1 returns ThrottlingException. What happens next?" Options: "Retry T1 until it works" / "Go to T2 in the list" / "Fail the request". Reveal: "Fallback goes to the next target in the ordered list."
4. T1 lights red: 429 throttle. Arrow moves to T2.
5. T2 does not send a first byte within the timeout: timeout badge, arrow moves to T3.
6. T3 answers. Response card shows `response.model` different from request (so traces must record which model answered).
7. After repeated T1 failures the circuit breaker opens: next requests skip T1 for a while (caption: "circuit breaker on by default").
8. Caption: "Routing picks a target; it does not add quota. CRIS (global.) is what spreads load across Regions." Also note the cache: T2 and T3 do not share T1's prompt cache.
Facts: fallback rules Oct 2026 (`matchModels`, ordered `routeToTarget`, first-byte timeout, circuit breaker on by default). Do not invent other field names. The 3 s timeout is illustrative: label it "example".

## 3. `w-d12gwmatrix` - filterable gateway matrix

A table widget with filter chips (multi-select, AND logic) and a text search box. Rows = products; columns = attributes. A "Reset" button. Each cell short (Yes / No / Preview / Enterprise / text up to 6 words). Row click expands a one-line note.

Filters (chips): "Runs in my AWS account", "Managed by AWS", "Open source", "Dollar budgets", "Routing by model name", "Ordered fallback", "Response or semantic cache", "Guardrails", "MCP tools too", "Bedrock with IAM".

Rows (all as of Dec 2026; values from research files only):
| Product | Where it runs | OSS | Dollar budgets | Fallback | Cache | Guardrails | MCP | Bedrock via IAM | Note |
|---|---|---|---|---|---|---|---|---|---|
| AgentCore Gateway (inference targets) | AWS managed | No | No (TPM rate limits) | Yes | No | Bedrock Guardrails, AgentCore Policy | Yes | Yes | Routes by model name; OpenAI, Anthropic, Bedrock dialects |
| Amazon Bedrock Gateway | AWS managed | No | Yes, per user/group | Not stated | No | Not stated | No | Yes | Gated preview |
| LiteLLM proxy | Self-hosted | Yes (Enterprise features) | Yes, key/user/team | Yes | Not in research | Not in research | Not in research | Yes | Spend writes batched (~60 s) |
| Portkey | Hosted or self-hosted | Gateway | Yes, USD/token caps | Yes | Not in research | Yes, 20+ deterministic + LLM | Not in research | Not in research | Caps can expire the key |
| Bifrost | Self-hosted | Yes | Yes, 4 tiers | Not in research | Not in research | Plugins | Not in research | Not in research | Overhead figures are vendor benchmarks |
| OpenRouter | Hosted | No | Not in research | Yes (provider routing) | No | No | No | BYOK only | 5.5% card fee on credits; zdr flag |
| Vercel AI Gateway | Hosted | No | Yes | Yes | Not in research | Not in research | No | BYOK | Zero markup incl. BYOK |
| Cloudflare AI Gateway | Hosted | No | No (rate limits) | Yes | Yes (response cache) | Not in research | No | Not in research | All plans |
| Helicone AI Gateway | Hosted | Yes | Not in research | Yes | Yes | Yes ("LLM security") | No | Not in research | 0% markup on credits |
| Kong AI Gateway | Self-hosted or Konnect | Core yes, AI plugins Enterprise | Cost-based rate limits | Yes | Yes (semantic) | Yes (sanitizer, prompt guard) | Yes | Yes (SigV4) | Claude Code on Bedrock example |
| Agent Router (ex Envoy AI Gateway) | Self-hosted (K8s) or Tetrate hosted | Yes | Token limits | Yes | No (core) | No (core) | Yes | Yes (OIDC -> IAM role) | Renamed 2026 |
| agentgateway | Self-hosted | Yes | Yes | Not in research | Not in research | Yes | Yes (+A2A) | Not in research | Rust proxy for LLM, MCP, A2A |
| Claude Apps Gateway | Self-hosted | No | Yes, per developer | Yes, ordered upstreams | No | No | No | Yes | OIDC user tokens only; fails open |

Rendering rule: show "Not in research" as a grey dash with tooltip "not verified for this page", never as "No". Footer line: "Sources: vendor docs and AWS docs read 2026-12-22 or Sep-Dec 2026 seed notes. Re-check before quoting."
Mapping of filters to cells: "Runs in my AWS account" = Self-hosted or AWS managed; "Managed by AWS" = AWS managed; "Dollar budgets" = cell starts with Yes; "Routing by model name" = all rows except Bedrock Gateway (Not stated); "MCP tools too" = MCP Yes; "Bedrock with IAM" = Yes or Yes (...).

## 4. `a-d12failover` - Claude Apps Gateway ordered upstreams and a spend cap

Stage: left a developer with Claude Code; middle "Claude Apps Gateway" with a small Postgres cylinder and a per-developer spend bar; right an ordered list of upstreams: U1 "Bedrock us-east-1 (account A)", U2 "Bedrock us-west-2 (account B)", U3 "Claude Platform on AWS", U4 "Anthropic API".
Steps (7, Predict at step 4):
1. Developer signs in with OIDC (token badge). Caption: "OIDC user tokens only: no service traffic."
2. Request goes to U1; U1 returns 429. Gateway moves to U2 (failover triggers listed: 5xx, 429, 401, 403, 404, timeout).
3. U2 answers; spend bar for this developer grows.
4. Predict: "The developer's spend reaches the cap in the admin block. What does the next request get?" Options: "Routed to a cheaper model" / "HTTP 429 billing_error" / "Queued until tomorrow". Reveal: 429 billing_error.
5. Next request returns 429 `billing_error`; bar shows red.
6. Postgres store goes down (cylinder greys out): caption "Default: fails open, requests continue uncapped". Requests flow again with a warning badge.
7. Caption: "No model routing and no caching: it fails over along the list you wrote."

## 5. `a-d12cache` - cache layout, hit and miss in a multi-turn agent

Stage: a horizontal prompt bar made of segments: [tools][system][reference doc][history turn 1][history turn 2]...[new turn]. Segment colours: cached-read green, cache-write orange, uncached grey. Checkpoint markers are small flags on segment boundaries. Under the bar a usage readout: `cacheRead`, `cacheWrite`, `input` token numbers and a hit-rate gauge (read / (read + write + input)). Right side a TTL clock (5 min) that resets on each hit.
Use illustrative token sizes: tools 2,000; system 1,500; doc 6,000; each turn adds about 800; new turn 200. Label them "illustrative".
Steps (10; Predict at steps 4 and 8):
1. Turn 1: whole prefix written (orange) at checkpoints after system (1 h) and after doc (5 min). Readout: write 9,500, read 0, input 200.
2. Turn 2 within 5 minutes: tools+system+doc read (green); turn 1 history written; checkpoint moves to the last stable block (end of history). Hit rate about 80%+.
3. TTL clock resets on the hit.
4. Predict: "The developer adds the current time to the top of the system prompt. What happens on the next call?" Options: "Only the time is uncached" / "Everything from the system prompt onward misses" / "Nothing changes". Reveal: everything from system on misses (tools segment still hits if it has its own checkpoint).
5. Show that miss: system, doc, history turn orange again; hit rate drops. Caption: "Put dynamic data after the last checkpoint."
6. Fix applied: time moved into the new turn segment; hits return.
7. Turn with many tool calls adds 25 blocks: lookback (about 20 blocks) misses the previous write; show a scanning bracket of 20 positions that does not reach the old flag.
8. Predict: "How do you get the hit back?" Options: "Raise the TTL to 1 h" / "Add a second checkpoint nearer the previous write" / "Remove the tools". Reveal: second checkpoint.
9. Second checkpoint added: read resumes.
10. Fan-out: three sub-agent calls sent at once all show orange writes; caption "An entry is readable only after the first response starts: send one first, then the rest." Then a staggered version shows one write and two reads.
Facts: 4 checkpoints max; TTL non-increasing (1 h before 5 min); reads 0.1x, writes 1.25x (5 min) / 2x (1 h) on Claude; reads do not count toward TPM.

## 6. `a-d12trim` - where tokens go in one agent step, lever by lever

Stage: one stacked horizontal bar "input tokens per model call" with segments: tool definitions, system prompt, history, tool results, new turn; and a separate small bar for output (with reasoning). Next to it a cost meter with two numbers: "tokens billed at full input price" and "relative cost" (start at 100%). Use illustrative sizes: tools 6,000 (30 tools), system 2,500, history 9,000, tool results 12,000, new turn 300, output 1,200 incl. reasoning. Label "illustrative".
Steps (7): each step applies one lever and animates the bar shrinking or recolouring, with a one-line caption including the interaction:
1. Baseline (100%).
2. Filter tools to 8 for this agent: tools 6,000 -> 1,600. Caption: "fix the list per agent, not per turn, or the cache misses".
3. Summarize or offload tool results (Stash-style preview + path): tool results 12,000 -> 1,500.
4. Cache the stable prefix: tools + system + history become green "cache read 0.1x" (relative cost recomputed with read at 0.1x).
5. Cap output and set effort per role: output 1,200 -> 500. Caption: "max_tokens also lowers the quota reservation".
6. Compaction near the limit: history 9,000 -> 2,000 with a one-time orange "cache write" flash. Caption: "compaction rewrites history: one miss".
7. Final: relative cost shown (compute it from the numbers; do not hard-code a claim), plus caption "Then price: smaller model, batch 50% for offline jobs, Flex where offered (not Claude 5.x on Bedrock)."

## 7. `w-d12cost` - monthly model cost calculator (different from Day 7's per-session calculator)

Inputs (all editable, with defaults; prices are user-entered and labelled "illustrative, enter your contracted or list prices"):
- Tasks per month (default 200,000); model calls per task (default 6); input tokens per call (default 12,000); output tokens per call (default 600).
- Model mix: two rows "Large model" and "Small model", each with input $/1M (defaults 3.00 and 0.80) and output $/1M (defaults 15.00 and 4.00), and a slider "share of calls on the small model" (0-100%, default 0).
- Caching: toggle on/off; "share of input tokens read from cache" slider (default 70%); "share written" slider (default 10%); write multiplier select 1.25x (5 min) or 2x (1 h); read multiplier fixed 0.1x with a note "Claude on Bedrock; other models differ".
- Batch: "share of calls that are offline" slider (default 0), applying 50% to those calls and disabling caching for that share (note: no caching on batch).
- Flex: checkbox with a "Flex discount %" number input defaulting to blank and a note "no published percentage; Claude 5.x on Bedrock is Standard only". Only applied if the user types a number.
- CRIS global: checkbox applying "about 10% lower" to on-demand calls, with the note "check data residency".
Outputs: monthly cost, cost per task, a stacked bar (input uncached, cache write, cache read, output) and a delta vs the baseline (all large model, no cache, no batch). Show the formula in a collapsible "How this is computed" line. No other price claims. Round to cents.

## 8. `a-d12trace` - an OTel span with gen_ai attributes reaching CloudWatch

Stage: left "Agent (Strands + ADOT)" with a nested span tree: `invoke_agent support-agent` > `chat claude-sonnet` and `execute_tool get_order`; middle "ADOT / OTLP"; right CloudWatch with three panels: "Transaction Search (spans as logs)", "GenAI observability: Model Invocations", "AWS/Bedrock metrics". A side card shows the attributes of the selected chat span.
Attribute card contents (exact names): `gen_ai.operation.name`, `gen_ai.provider.name = aws.bedrock`, `gen_ai.request.model`, `gen_ai.response.model`, `gen_ai.request.max_tokens = 800`, `gen_ai.usage.input_tokens = 212`, `gen_ai.usage.output_tokens = 380`, `gen_ai.usage.cache_read.input_tokens = 6144`, `gen_ai.usage.cache_creation.input_tokens = 0`, `gen_ai.response.finish_reasons`, `gen_ai.conversation.id`, `gen_ai.agent.name`. Show `gen_ai.input.messages` greyed with the label "off by default (opt in)". Show a strikethrough chip "gen_ai.system (deprecated)" and "gen_ai.usage.prompt_tokens (deprecated)".
Steps (7, Predict at step 5):
1. Agent span starts (`gen_ai.conversation.id`, `gen_ai.agent.name`).
2. Model call span with request attributes.
3. Response attributes added (response.model, usage, finish reason).
4. Tool span (`gen_ai.tool.name`, `gen_ai.tool.call.id`).
5. Predict: "No spans appear in CloudWatch. What is the most likely missing step?" Options: "Turn on model invocation logging" / "Enable Transaction Search once per account and Region" / "Add the ModelId dimension". Reveal: Transaction Search.
6. Spans exported via OTLP to CloudWatch; Transaction Search panel fills; GenAI observability shows the trace.
7. In parallel, Bedrock publishes `AWS/Bedrock` metrics (Invocations, InputTokenCount, OutputTokenCount, CacheReadInputTokenCount, InvocationThrottles) with no setup; caption: "Metrics need no setup; invocation logs are off by default and cover bedrock-runtime only."
Note under the stage: "OTel GenAI conventions are Development status (Dec 2026) and moved to their own repository; pin instrumentation versions." The operation values `chat`, `invoke_agent`, `execute_tool` and the span name format are [S] in research: keep them as display labels, do not present them as a spec quote.

---

## Suggested screenshots (`shots.json`, 10-20)
Top at 1440x900; `dg-d12gateway` with `slot=gw:or` and `slot=gw:cag`, and one dark (`dark=1`); `a-d12route` n=6; `w-d12gwmatrix` after clicking the "Dollar budgets" chip; `a-d12failover` n=5; `a-d12cache` n=5 and n=10 (one with `adark=1`); `a-d12trim` n=7; `w-d12cost` default; `a-d12trace` n=6; one at `870,900` and one at `390,844` (pick the matrix, which must not scroll horizontally: let it collapse to cards on narrow widths).

## Quiz and export hints (for data.js and export.js)
- Exactly 5 questions per section d12s1..d12s8 and 10 for d12cp; mix single and "choose two"; scenario style. Good distractor pairs from the page: AgentCore Gateway vs Amazon Bedrock Gateway; rate limits (TPM) vs dollar budgets; IPR (no Claude) vs smart routing (Anthropic and OpenAI, preview); response cache vs prompt cache; classic Budgets (hours) vs AI cost budget (minutes, SCP block, account level) vs user/group AI budgets (alert only, preview); invocation logging (runtime only, off by default) vs metrics (no setup); `Invocations` excludes throttles; `gen_ai.system` deprecated for `gen_ai.provider.name`; Strands `auto` skips application inference profile ARNs -> `strategy="anthropic"`; Claude Apps Gateway fails open and accepts OIDC user tokens only; Envoy AI Gateway renamed Agent Router; OpenRouter fee is on credit purchases, not inference.
- EXAM_D12 items: use `s` values d12s1..d12s8 only; weight Domain 4 (caching, cost, observability) for AIP-C01.
- FLASH_D12: 25-40 cards; every number from research/12d-gateways-cost.md (for example: 20-block lookback, 100 KB inline log body, AI cost budgets update within minutes, classic Budgets up to 3 times a day 8-12 h apart, Anomaly Detection up to 24 h and 10 days history, OpenAI 12h write 2.5x, Gemini 4 minimum 4,096 and 1.25x writes from 2027-01-12, request metadata 16 entries x 256 chars, smart routing 40-50% / Monday.com 57%).
