# Deep dive A (day9) - visuals spec for the VISUALS agent

Content agent wrote content_a/b/c.html and terms.js. You write data.js, export.js, anims.js, test_cfg.json, test_extra.js, shots.json.
Facts below are from research/12a-models.md and research/05-models-and-providers.md (all [V] unless marked). Do not add facts that are not here or in those files. Plain ASCII only, plain hyphens, no "slide N", no internal ids in visible text.
Prefix every helper in anims.js with `d9` (for example `d9pill`, `d9row`).

Placeholders (8), in page order:

| # | Id | Kind | Section |
|---|---|---|---|
| 1 | `a-d9card` | animation | How to read a model (d9s1) |
| 2 | `a-d9params` | animation | Anthropic Claude (d9s2) |
| 3 | `dg-d9oai` | diagram (Arch), slot | OpenAI: GPT and gpt-oss (d9s3) |
| 4 | `dg-d9gemini` | diagram (Arch) | Google Gemini and Gemma (d9s4) |
| 5 | `w-d9atlas` | widget: filterable matrix | Open weight families (d9s6) |
| 6 | `dg-d9where` | diagram (Arch), swappable model-source slot | Where each model runs (d9s7) |
| 7 | `w-d9pick` | widget: role-based picker | Picking models for agent roles (d9s8) |
| 8 | `a-d9migrate` | animation | Lifecycle, end of life, migration (d9s9) |

Section d9s5 (Nova and Ergo) has an inline `.vgrid` of four SVG cards and no placeholder; that is intentional.

---

## 1. a-d9card - "Read a model card" (animation, 10 steps)

Purpose: teach the ten fields of a model card by highlighting them one at a time on a stylised card.
Stage: a mock card on the left (header "Model card: Claude Opus 5.6"), a "what it means for your agent" panel on the right. Each step highlights one row (orange outline) and writes a one-line meaning on the right. A toggle (two buttons above the stage) swaps the card between **Claude Opus 5.6** and **Llama 4 Maverick 17B** so the learner sees contrasting values; steps stay the same.

Rows and values (left = Opus 5.6, right = Llama 4 Maverick):
1. Context window: 1M tokens | 1M tokens. Caption: "Step 1 - Context window: total tokens in and out per request. Both say 1M."
2. Max output: 128K | 8K. Caption: "Step 2 - Max output: the longest single reply. Maverick's 8K cannot write a long file in one turn."
3. Modalities: text + image in, text out | text + image in, text out. Caption: "Step 3 - Modalities: what goes in and comes out."
4. Reasoning / effort: adaptive, always on, effort low..max, default medium | none listed. Caption: "Step 4 - Reasoning: always on means thinking tokens count as output; tune effort, not on/off."
5. Tool use: client tools; tool_choice auto or none only; server tool search | client tools (runtime). Caption: "Step 5 - Tools: Opus 5.6 rejects a forced tool_choice."
6. Structured output: yes | not listed. Caption: "Step 6 - Structured output: schema-checked JSON and strict tools."
7. Caching: explicit, 512-token minimum, 5 min or 1 h | not listed. Caption: "Step 7 - Caching: the shared prefix must be at least the minimum or it is silently not cached."
8. Burndown: 10x output | 1:1. Caption: "Step 8 - Burndown: one Opus 5.6 output token uses 10 quota tokens."
9. Endpoints / profiles: bedrock-runtime, us. and global. only | bedrock-runtime, In-Region us-east-1, us-east-2, us-west-1, us-west-2. Caption: "Step 9 - Endpoints and profiles: Opus 5.6 has no eu. profile and no In-Region."
10. Lifecycle: Active, launched 2026-12-21, EOL no sooner than 2027-12-21 | Legacy since 2026-09-30, EOL 2027-03-30. Caption: "Step 10 - Lifecycle: Maverick calls fail after 2027-03-30."
End state: all ten rows ticked; footer text "Also on the card: tiers, batch, licence, price on newer cards."
Predict prompt (optional, before step 2): "Which model can write a 20,000-token file in one reply?" -> reveal "Opus 5.6 (128K max output); Maverick stops at 8K."

## 2. a-d9params - "A Claude 4 request meets Opus 5.6" (animation, 6 steps)

Purpose: show the request rules on Bedrock Opus 5.6 by replaying an old framework request and fixing it field by field.
Stage: left a JSON request box, right a response lane that shows "400 ValidationException" or "200 OK".
Initial request (InvokeModel / Messages style):
```
{"model":"us.anthropic.claude-opus-5-6","max_tokens":128000,
 "temperature":0.2,"top_k":40,
 "thinking":{"type":"enabled","budget_tokens":8000},
 "tool_choice":{"type":"any"}, "tools":[...], "messages":[...]}
```
Steps:
1. Send. Response 400. Caption: "Step 1 - temperature 0.2 and top_k: Opus 5.6 accepts only temperature 1.0 or top_p 0.99, or neither, and no top_k." Highlight both fields red, then strike them out.
2. Send again. 400. Caption: "Step 2 - thinking type enabled with budget_tokens is not accepted on models after the 4.6 generation. Thinking is adaptive and always on; use effort." Replace the thinking line with a plain `effort: "medium"` line. The exact JSON path of the effort field on Bedrock was not verified, so show only that key and value, not a nesting.
3. Send again. 400. Caption: "Step 3 - tool_choice any forces a tool; Opus 5.6 allows only auto or none." Replace with `"tool_choice":{"type":"auto"}`.
4. Send again. Error panel "Retention mode" (not 400 text, use a grey "blocked" chip). Caption: "Step 4 - Opus 5.6 needs the aws_review retention mode on the account or project, unless the account is ZDR- or EFS-approved."
5. Send again. 200 OK. Caption: "Step 5 - Works. max_tokens 128000 still reserves input + 128000 x 1 of TPM at the start, and output burns 10x."
6. Change max_tokens to 4096. Caption: "Step 6 - Size max_tokens near the real output: the reservation drops and more requests fit in the same quota."
Predict prompt before step 1: "How many errors before this request succeeds?" options 1 / 2 / 3 / 4 -> reveal "Three 400s plus the retention-mode setting."

## 3. dg-d9oai - "OpenAI models: three doors" (Arch diagram, 5 steps, 1 slot)

cfg.title: "OpenAI models on AWS and direct". w 900, h 400.
Slot `model` (t: "Model"): opts
- `gpt56` t "GPT-5.6 Sol" tip "Closed weight; runtime needs us. or global. CRIS ID; mantle In-Region"
- `oss` t "gpt-oss-120b" tip "Open weight; Responses only on mantle"
- `g63` t "GPT-6.3 Astra" tip "Closed weight; newest flagship, 1,050,000 context"
Groups: cloud "AWS Cloud" (x 150..620) containing region box "us-east-1"; ext group "Internet" on the right for "OpenAI API"; box group "Your app" on the left.
Nodes: `app` (ic app, t "Agent (OpenAI SDK)"), `rt` (ic bedrock, t "bedrock-runtime /openai/v1"), `mt` (ic bedrock, t "bedrock-mantle"), `gr` (ab:'GR', col:'#dd344c', t "Guardrails"; there is no Guardrails icon key) attached to rt, `cr` (ab:'CRIS', col:'#00a4a6', t "CRIS profiles") attached to rt, `st` (ab:'ST', col:'#8c4fff', t "Server tools") attached to mt, `oai` (ab:'OAI', col:'#10a37f', t "OpenAI API"), `hf` (ab:'HF', col:'#ffb000', t "Weights (self-host)") shown only for `oss`.
Edges and steps:
1. app -> rt (call). "1. Default door: bedrock-runtime at /openai/v1 with a Bedrock API key or SigV4."
2. rt -> cr / rt -> gr (log/k box). "2. Runtime adds CRIS and Guardrails. Responses here is synchronous, no server tools except web search."
3. app -> mt (call). "3. Mantle: server-side tools, background Responses, Projects. No Guardrails, no CRIS."
4. app -> oai (call, ext). "4. OpenAI API directly: OpenAI is the processor; OpenAI API key over the internet."
5. (oss only) hf node lights. "5. gpt-oss weights can be self-hosted or imported with Custom Model Import (GPT-OSS, us-east-1)."
Per-option notes (cfg notes by sel.model):
- gpt56: "ID openai.gpt-5.6-sol. Runtime: name us.openai.gpt-5.6-sol or global.openai.gpt-5.6-sol (no In-Region); Responses, Chat Completions, Converse (no Invoke). Mantle: In-Region (us-east-1, us-east-2 listed). Global $4.00 in / $20.00 out per 1M, Standard tier only, 10x burndown. IAM also needs bedrock:InvokeModel on the default project ARN."
- oss: "Runtime ID openai.gpt-oss-120b-1:0: Chat Completions, Converse, Invoke, no Responses. Mantle ID openai.gpt-oss-120b at /v1: Responses and Chat Completions. 128K context, 16K output, reasoning low/medium/high, on by default."
- g63: "Launched 2026-12-11. 1,050,000 context, 130,000 output, text and image in (audio and video coming soon). Runtime: Responses, Chat Completions, Converse, Invoke. Mantle: Responses, Chat Completions."
For gpt56 and g63 hide `hf` (dim or omit). Step 5 caption for those: "5. Closed weight: no self-hosting; the OpenAI API and Bedrock are the doors."

## 4. dg-d9gemini - "Gemini and Gemma: who serves what" (Arch diagram, 4 steps, no slot)

cfg.title: "Google models from an agent on AWS". w 900, h 380.
Groups: cloud "AWS Cloud" (left two-thirds) with box "Amazon Bedrock" containing nodes `rt` (ic bedrock, t "bedrock-runtime") and `mt` (ic bedrock, t "bedrock-mantle"); ext group "Google" (right) with nodes `gapi` (ab:'GA', col:'#4285f4', t "Gemini API") and `gcp` (ab:'GCP', col:'#34a853', t "Gemini Enterprise Agent Platform").
Other nodes: `ag` (ic agentcore, t "Agent on AgentCore") in the AWS group; `gm` (ab:'G4', col:'#4285f4', t "Gemma 4") under mt; `x` (ab:'X', col:'#7d8998', t "No Gemini") under rt, dim.
Steps:
1. ag -> mt -> gm. "1. Gemma 4 is on Bedrock, mantle only, at https://bedrock-mantle.{region}.api.aws/openai/v1 (Responses, Chat Completions)."
2. ag -> rt, show x. "2. bedrock-runtime serves no Google model: no Gemini, and Gemma 4 is not on runtime (so no Converse, Guardrails or CRIS)."
3. ag -> gapi (call, crosses into ext). "3. Gemini 4 (Carbon, Neon, Helium) through the Gemini API, for example with the Strands Google provider. Google is the processor."
4. ag -> gcp. "4. Or through Google Cloud's Gemini Enterprise Agent Platform (formerly Vertex AI), which also serves Claude."
Notes: "Gemma 4 31B: 30.7B dense, 256K context, text, image and video in, Apache 2.0, Active (EOL no sooner than 2027-03-31). Gemma 3 is Legacy, EOL 2027-03-30. gemini-4-argon was auto-routed to gemini-4-carbon at Carbon rates from 2026-12-15."

## 5. w-d9atlas - filterable model matrix (widget)

Purpose: one table of the models on this page with filters. Columns: Model, Provider, Weights (closed/open), Bedrock status, EOL, Endpoints (runtime / mantle), Context / max output, Notes. Hover a row for its source (card name).
Filters (button groups, multi-select off = "All"): Weights [All, Closed, Open]; Status [All, Active, Legacy]; Endpoint [All, runtime, mantle]; Role [All, lead, worker, router, coding, voice, embeddings].
Show a count "N of M models". Legacy rows get a `chip prev`-style amber badge "Legacy, EOL yyyy-mm-dd". Sort by provider then name. No horizontal scroll: wrap Notes, keep other cells `nw` where short; at 390px collapse to cards.

Data rows (m, prov, w, st, eol, ep, cx, roles, note, src):
- Claude Fable 5.2 | Anthropic | closed | Active | no sooner than 2027-11-09 | runtime | 1M / 128K | lead | us., global.; aws_review required; effort default high | Bedrock card Fable 5.2
- Claude Opus 5.6 | Anthropic | closed | Active | no sooner than 2027-12-21 | runtime | 1M / 128K | lead, coding | us., global. (no eu.); aws_review; tool_choice auto/none | Opus 5.6 card
- Claude Sonnet 5.6 | Anthropic | closed | Active | no sooner than 2027-12-21 | runtime | 1M / 128K | worker | us., in., global. | Sonnet 5.6 card
- Claude Haiku 5.5 | Anthropic | closed | Active | no sooner than 2027-10-07 | runtime, mantle | 1M / 128K | router, worker | eu. profile; thinking can be disabled; no batch | Haiku 5.5 card
- Claude Sonnet 4.5 | Anthropic | closed | Legacy | 2027-04-08 | runtime | 200K / 64K | - | retired on the Claude API, still on Bedrock runtime | lifecycle page, Claude overview
- Claude Opus 4.5 | Anthropic | closed | Legacy | 2027-05-23 | runtime | 200K / 64K | - | public extended access from 2027-02-23 | lifecycle page
- GPT-6.3 Astra | OpenAI | closed | Active | no sooner than 2027-12-11 | runtime, mantle | 1,050,000 / 130,000 | lead, coding | launched 2026-12-11 | GPT-6.3 Astra card
- GPT-5.6 Sol | OpenAI | closed | Active | no sooner than 2027-07-13 | runtime, mantle | 1,050,000 / 128,000 | lead, worker | runtime CRIS only; $4 / $20 global; 10x burndown | GPT-5.6 Sol card
- gpt-oss-120b | OpenAI | open | Active | - | runtime, mantle | 128K / 16K | worker, router | Responses only on mantle | gpt-oss-120b card
- Gemma 4 31B | Google | open | Active | no sooner than 2027-03-31 | mantle | 256K / - | worker, router | mantle /openai/v1 only; Apache 2.0 | Gemma 4 31B card
- Gemma 3 12B IT | Google | open | Legacy | 2027-03-30 | runtime | - | - | | lifecycle page
- Ergo-1.0 | Amazon | open | Active | 45-day notice | runtime | 1M / 131,072 | worker, coding | $1 / $3 global; ZDR; effort fixed | Ergo-1.0 card
- Nova 2 Lite | Amazon | closed | Active | - | runtime | 1M / 64K | router, worker | eu. profile; no structured outputs | Nova 2 Lite card
- Nova 2.5 Sonic | Amazon | closed | Active | no sooner than 2027-10-05 | runtime | 256K / 64K | voice | bidirectional stream only | Nova 2.5 Sonic card
- Nova Multimodal Embeddings | Amazon | closed | Active | - | runtime | - | embeddings | text, image, video | Amazon model cards page
- Llama 4 Maverick 17B | Meta | open | Legacy | 2027-03-30 | runtime | 1M / 8K | - | 128-expert MoE; no newer Llama on Bedrock | Llama 4 Maverick card
- Llama 4 Scout 17B | Meta | open | Legacy | 2027-03-30 | runtime | - | - | | lifecycle page
- Llama 3.3 70B | Meta | open | Legacy | 2027-03-30 | runtime | - | - | Custom Model Import supports the 3.3 architecture | lifecycle page
- DeepSeek V3.2 | DeepSeek | open | Active | - | runtime, mantle | 164K / 8K | worker | MoE; client tools, no server tools; text only | DeepSeek V3.2 card
- DeepSeek-R1 | DeepSeek | open | Legacy | 2027-03-30 | runtime | - | - | deepseek.r1-v1:0 | lifecycle page
- DeepSeek-V3.1 | DeepSeek | open | Legacy | 2027-03-30 | runtime, mantle | - | - | deepseek.v3-v1:0 / deepseek.v3.1 | lifecycle page
- Qwen3 Coder Next | Qwen | open | Active | - | runtime, mantle | 256K / 16K | coding | no Responses | Qwen3 Coder Next card
- Qwen3 Coder 480B A35B | Qwen | open | Legacy | 2027-03-30 | runtime, mantle | - | - | | lifecycle page
- Qwen3 235B A22B 2507 | Qwen | open | Active | - | - | - | worker | card not read: show "-" for endpoint | catalog index
- Kimi K3.1 Pro - Highspeed | Moonshot | open | Active | 45-day notice | runtime | 1M / - | coding, worker | text and image; Chat Completions recommended | Kimi K3.1 card
- Kimi K3 | Moonshot | open | Legacy | 2027-01-30 | runtime | 1M / - | - | Legacy 2026-12-16, 89 days after launch | Kimi K3 card
- Kimi K2.5 | Moonshot | open | Legacy | 2027-04-25 | runtime, mantle | 256K / 16K | - | | Kimi K2.5 card
- Kimi K2 Thinking | Moonshot | open | Legacy | 2027-03-30 | runtime, mantle | - | - | moonshot. / moonshotai. IDs | lifecycle page
- Mistral Large 3 | Mistral | open | Active | - | runtime, mantle | 256K / 32K | worker | 675B; text and image | Mistral Large 3 card
- Devstral 2 123B | Mistral | open | Legacy | 2027-03-30 | runtime | - | - | | lifecycle page
- MiniMax M2 | MiniMax | open | Legacy | 2027-03-30 | runtime | - | - | | lifecycle page
- GLM 4.7 | Z.AI | open | Legacy | 2027-03-30 | runtime | - | - | | lifecycle page
Note for builder: where a value is "-", show a muted dash; never invent it. For MiniMax M2.5, GLM 5.x, Grok, Nemotron 3 do NOT add rows (cards not read).

## 6. dg-d9where - "One agent, many doors" (Arch diagram, 5 steps, swappable model-source slot)

cfg.title: "Where the model call goes". w 960, h 420.
Slot `src` (t: "Model source") opts, each changing the right-hand tile, its group, the edge label and the note:
- `rt` t "Bedrock runtime" tip "AWS processes; Guardrails, CRIS" - node in AWS Cloud > region group, ic bedrock, t "bedrock-runtime".
- `mt` t "Bedrock mantle" tip "AWS processes; server tools, no Guardrails" - ic bedrock, t "bedrock-mantle".
- `cpoa` t "Claude Platform on AWS" tip "Anthropic processes; AWS IAM and billing" - ab:'CPA', col:'#d97757', in an ext group labelled "Anthropic-operated" next to the AWS Cloud group, plus a tile inside AWS (ic marketplace, t "Marketplace billing").
- `prov` t "Provider API" tip "Provider processes; API key over the internet" - ext group "Internet", ab:'API', col:'#7d8998', t "Provider API".
- `sm` t "SageMaker AI endpoint" tip "You run the model on managed endpoints" - ic sagemaker in VPC group.
- `eks` t "Self-host on EKS (vLLM)" tip "You run the GPUs" - ic eks in VPC group, plus ab:'vLLM', col:'#30a2ff'.
Fixed nodes: `user` (ic user), `ag` (ic agentcore, t "Agent (AgentCore Runtime)"), `iam` (ic iam), `ct` (ic cloudtrail), `gw` (ab:'GW', col:'#e7157b', t "Gateway (Deep dive D)", dim) between ag and source.
Steps:
1. user -> ag. "1. A user request reaches the agent."
2. ag -> iam (token). Caption per src: rt/mt "2. The agent signs with its IAM role (SigV4) or a short-term Bedrock API key."; cpoa "2. IAM auth, with outbound web identity federation, to aws-external-anthropic.{region}.api.aws."; prov "2. A provider API key from Secrets Manager (show ic secrets instead of iam)."; sm/eks "2. IAM inside your VPC; you choose the auth in front of the model server."
3. ag -> source (call). Edge label = source name; lp to avoid collision.
4. source -> ct (log). rt/mt/cpoa/sm/eks "4. CloudTrail records the call."; prov "4. Outside AWS: the provider's logs, not CloudTrail."
5. Highlight source tile. Caption per src = the note below.
Notes per option (who processes, model IDs, lifecycle):
- rt: "AWS processes the data. Bedrock IDs and CRIS profiles (Opus 5.6: us./global. only). Guardrails, Knowledge Bases, application inference profiles. Lifecycle from the Bedrock card."
- mt: "AWS processes. Responses, Chat Completions, Messages; server-side tools, background Responses, Projects; no Guardrails, no CRIS. Gemma 4 lives only here; Opus/Sonnet 5.6 are not here."
- cpoa: "Anthropic processes. Claude API model IDs (claude-opus-5-6), Anthropic features the same day, Anthropic's retirement dates. Billing through AWS Marketplace."
- prov: "The provider processes. Newest features first; separate terms and keys; traffic leaves AWS."
- sm: "You run the model on SageMaker AI endpoints (JumpStart public or proprietary models). Your capacity and scaling."
- eks: "You run open weights with vLLM on GPU nodes in your VPC: nothing leaves your network and the model never hits a Bedrock EOL, but you own GPUs, scaling and patching."
No `na` combinations needed.

## 7. w-d9pick - role-based picker (widget)

Purpose: pick a role and constraints, get 1-3 starting-point models with a reason and a "cost per task" hint.
Inputs:
- Role (radio): Lead / orchestrator, Tool-heavy worker, Router / classifier, Extraction to a schema, Coding agent, Voice, Embeddings.
- Constraints (checkboxes): "EU data residency (eu. profile)", "Open weight required", "Must use bedrock-runtime features (Guardrails, CRIS)", "Lowest cost".
Output: cards with model name, door, why, and a warning line. Show "No match on Bedrock: consider self-hosting or another provider" when filters remove all.
Rules (data, apply filters in order: residency, open weight, runtime, then sort by cost if Lowest cost):
- Lead: Claude Opus 5.6 (runtime, closed, no eu.; "Anthropic: start here"; warn "needs aws_review"), Claude Fable 5.2 (runtime, closed, no eu.; "when Opus at higher effort still fails"; warn "2x Opus list price, aws_review"), GPT-6.3 Astra (runtime/mantle, closed; "OpenAI flagship"). Open-weight fallback: Ergo-1.0 ("open weight, 1M context; lead only if your evals pass").
- Worker: Claude Sonnet 5.6 (runtime, closed, no eu.), Ergo-1.0 (runtime, open, no eu.; "$1 / $3, ZDR"), GPT-6.2 Sol (closed), Mistral Large 3 (open, runtime+mantle), DeepSeek V3.2 (open).
- Router: Claude Haiku 5.5 (runtime+mantle, closed, eu. yes), Nova 2 Lite (runtime, closed, eu. yes; warn "no structured outputs"), GPT-6 Luna (closed), gpt-oss-120b (open; In-Region in many Regions), Gemma 4 31B (open, mantle only -> excluded by the runtime constraint).
- Extraction: Haiku 5.5 (eu. yes, structured outputs), Ergo-1.0 (open, structured outputs), Claude Sonnet 5.6 (strict tools). Warn on Nova 2 Lite: "no structured outputs".
- Coding: Claude Opus 5.6, Ergo-1.0 ("works with Codex, Kiro, OpenCode; Claude Code via LiteLLM"), Qwen3 Coder Next (open), Kimi K3.1 Pro - Highspeed (open; warn "45-day EOL notice").
- Voice: Nova 2.5 Sonic (runtime, closed; "bidirectional stream; tool calling"). Outside Bedrock note: "Gemini Live 1 (Google)".
- Embeddings: Nova Multimodal Embeddings (closed), Cohere Embed v4 (closed). No open-weight option on this page -> show the "No match" text if Open weight is ticked.
Residency: only Haiku 5.5 and Nova 2 Lite carry eu. among the above; everything else is excluded when the EU box is ticked (show reason "no eu. profile on the card").
Cost hint (Lowest cost sort, per 1M in / out, as of Dec 2026): Haiku 5.5 0.10 / 0.50 (Claude API list), Ergo 1.00 / 3.00 (Bedrock global), Sonnet 5.6 2 / 10, Opus 5.6 4 / 20, GPT-5.6 Sol 4 / 20 (Bedrock global), Fable 5.2 8 / 40. Others: "price not verified" (sort last).
Footer: "Starting points for your evals, not a ranking. Judge by cost per completed task."

## 8. a-d9migrate - "Migrating off a Legacy model" (animation, 7 steps)

Purpose: walk a real migration: Llama 4 Maverick (Legacy, EOL 2027-03-30) to an Active model, through the five test steps.
Stage: a horizontal timeline at the top (2026-09-30 Legacy, today 2026-12-22, 2027-03-30 EOL), a config box `MODEL_ID=meta.llama4-maverick-17b-instruct-v1:0`, an eval scoreboard (success %, cost per completed task, p95 latency) with two columns "old" and "new", and a traffic split bar.
Steps:
1. Timeline: marker at 2026-09-30 turns amber "Legacy". Caption: "Step 1 - Legacy since 2026-09-30: new accounts blocked, idle access can lapse after 15 days, EOL 2027-03-30."
2. Inventory: three code/config chips light up (agent config, env var, a hard-coded string). Caption: "Step 2 - Inventory every place the ID appears; confirm with invocation logs which IDs are really called."
3. Card diff panel: lines "max output 8K -> 32K", "Converse and Invoke -> also Chat Completions", "runtime only -> runtime and mantle", "text + image in". Candidate = Mistral Large 3 (label "candidate, not an AWS recommendation"). Caption: "Step 3 - Compare the two cards: limits, APIs, endpoints, Regions, tiers."
4. Offline eval: scoreboard fills with placeholder bars labelled "your numbers" (no invented percentages). Caption: "Step 4 - Run your evaluation set on both: success rate, cost per completed task, latency."
5. Canary: traffic bar 95/5. Caption: "Step 5 - Canary 5% behind a config flag (or shadow a copy of live traffic)."
6. Switch: config box changes to `MODEL_ID=mistral.<large-3-id>` shown literally as "MODEL_ID = Mistral Large 3 (ID from the card)"; traffic 0/100; alarm icon (ic cloudwatch) watching error rate and cost. Caption: "Step 6 - Switch by configuration with alarms; keep the old ID as rollback until EOL."
7. Timeline: 2027-03-30 marker turns red "EOL: calls fail". Caption: "Step 7 - After EOL nothing migrates for you: calls to the old ID fail."
Toggle (two buttons): "Legacy (old policy, at least 6 months)" vs "New policy (45-day notice)": the second swaps the example to Kimi K3 (Legacy 2026-12-16, EOL 2027-01-30) and compresses the timeline; caption 1 becomes "Step 1 - Kimi K3: Legacy 2026-12-16, 89 days after launch; EOL 2027-01-30." Candidate in step 3 becomes "Kimi K3.1 Pro - Highspeed (Active, also 45-day notice)".
Predict prompt before step 7: "What happens to a call to the old ID on 2027-03-31?" -> reveal "It fails; there is no automatic migration."

---

## Quiz guidance (data.js QUIZ: 5 per section, 10 for d9cp)
Suggested scenario anchors per section (use only facts on the page):
- d9s1: closed vs open (self-host, licence), max output vs context (Maverick 8K), reading modelLifecycle instead of the index, burndown 10x, Gemma 4 mantle-only.
- d9s2: temperature 0.2 rejected; tool_choice any rejected; EU residency (Haiku 5.5 eu.); aws_review; Fable vs Opus positioning; Sonnet 4.5 retired on Claude API but on Bedrock.
- d9s3: GPT-5.6 Sol runtime needs CRIS ID; gpt-oss Responses on mantle only; server tools on mantle; Converse rejects document blocks for GPT-5.6 Sol; default project IAM.
- d9s4: Gemini not on Bedrock; Gemma 4 /openai/v1 on mantle; argon auto-route to Carbon; Gemma not in Custom Model Import.
- d9s5: Ergo effort fixed (none -> 400); Nova 2 Lite no structured outputs; Ergo Flex same price; Nova 2.5 Sonic bidirectional stream; Nova 2 Lite past its floor date and still Active.
- d9s6: 2026-09-30 batch to Legacy; 15-day inactivity; Kimi K3 45-day policy; IDs differ runtime vs mantle; Custom Model Import architectures (no Llama 4).
- d9s7: who processes per door; Opus 5.6 not on mantle; Claude Platform on AWS uses Claude API IDs and Anthropic lifecycle; self-host keeps a model past EOL.
- d9s8: role mapping; cost per completed task arithmetic (0.39 vs 0.25, 80% success -> 0.49); levers (cache, effort, batch, cascade); 15x tokens for multi-agent.
- d9s9: Active/Legacy/EOL; no auto-migration; public extended access price; five migration steps; what breaks (sampling, tokenizer, cache minimums).
Exams tags: d9s2 and d9s8 lean cca + aip; d9s1, d9s7, d9s9 aip + aib; d9s6 aip.

## Flashcards (export.js FLASH_D9, 25-40) - candidates
Opus 5.6 default effort (medium); Fable 5.2 default effort (high); Claude API prices for the four models; cache-read share (5% Opus/Sonnet 5.6, 2.5% Fable 5.2, 10% others); Haiku 5.5 In-Region only eu-west-2; Haiku 5.5 no batch on Bedrock; GPT-6.3 Astra context/output; GPT-5.6 Sol global price; GPT-5.6 Sol runtime needs CRIS ID; gpt-oss runtime vs mantle IDs; Gemma 4 path; Gemini 4 model codes; gemini-4-argon routing; Ergo params and price; Ergo effort fixed; Nova 2.5 Sonic API; Nova 2 Lite profiles; Llama 4 Maverick output 8K and EOL; DeepSeek V3.2 context 164K / 8K; Qwen3 Coder Next 256K / 16K; Kimi K3 Legacy 2026-12-16 / EOL 2027-01-30; Kimi K2.5 EOL 2027-04-25; Mistral Large 3 675B 256K / 32K; Custom Model Import Regions and architectures; public extended access; 15-day inactivity; new lifecycle policy start date 2026-09-07; Sonnet 4.5 Bedrock EOL 2027-04-08.

## Q&A bank (QBANK_D9, 6-10) - candidates
"Our compliance team says Bedrock never stores prompts; can we adopt Opus 5.6?" / "We fine-tuned Llama 4; how do we serve it on AWS?" / "Why does gpt-oss reject Responses calls on runtime?" / "Gemini or Claude for our lead agent?" / "What is the real cost difference between all-Claude and Ergo workers?" / "How do we avoid a Kimi K3-style surprise?" / "Can we fail over Claude from Bedrock to Claude Platform on AWS?" (yes via a gateway; different processor and IDs).

## Screenshot hints (shots.json)
Top of page; a-d9card at n=10 both toggles; a-d9params n=6; dg-d9oai with slot model:oss and model:gpt56; dg-d9gemini n=4 dark; w-d9atlas with Status=Legacy filter (click); dg-d9where slot src:eks and src:cpoa; w-d9pick Role=Router with EU ticked; a-d9migrate n=7 and the 45-day toggle; one at 870,900 and one at 390,844 (atlas card view).
test_cfg term suggestion: "Legacy" (appears 6+ times). qsec suggestion: d9s2.
