# AgentCore and more - Research 05: Models and providers for agents

Checked 2026-12-21. Every [V] source was read on 2026-12-21. Read-only research, no AWS API or CLI calls.
Tags: [V id] = primary source read today (id -> URL in Sources). [S id] = secondary source only. [U] = not verified (what was tried is stated). [M] = aviaws internal test notes, Oct 2026, not re-checked today.

## Sources
Primary. D = https://docs.aws.amazon.com/bedrock/latest/userguide/
- A1 D + model-cards.html (Models at a glance; D + models-supported.html now only points here)
- A2 D + model-cards-anthropic.html | A3 D + model-card-anthropic-claude-opus-5-6.html | A4 D + model-card-anthropic-claude-sonnet-5-6.html
- A5 D + model-card-anthropic-claude-haiku-5-5.html | A6 D + model-card-anthropic-claude-fable-5-2.html
- N1 D + model-cards-amazon.html | N2 D + model-card-amazon-nova-2-lite.html | E1 D + model-card-amazon-ergo-1-0.html
- O1 D + model-cards-openai.html | O2 D + model-card-openai-gpt-oss-120b.html
- L1 D + model-lifecycle.html | L2 D + model-lifecycle-legacy.html
- F1 D + prompt-caching.html | F2 D + service-tiers-inference.html | F3 D + quotas-token-burndown.html | F4 D + structured-output.html
- F5 D + endpoints.html | F6 D + api-keys.html | F7 D + prompt-routing.html | F8 D + cross-region-inference.html
- F9 D + inference-profiles-prereq.html | F10 D + guardrails.html
- F11 https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html
- F12 https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_ToolChoice.html
- P1 https://aws.amazon.com/bedrock/pricing/ (prices load dynamically; only static text readable)
- B1 https://aws.amazon.com/blogs/machine-learning/reinvent-2026-recap-control-ai-costs-and-govern-agent-fleets-with-amazon-bedrock-agentcore-and-strands/
- B2 https://aws.amazon.com/blogs/machine-learning/introducing-claude-opus-5-6-and-claude-sonnet-5-6-on-aws/
- C1 https://platform.claude.com/docs/en/build-with-claude/claude-platform-on-aws
- R1 https://www.anthropic.com/engineering/multi-agent-research-system
- ST1 https://strandsagents.com/latest/documentation/docs/user-guide/concepts/model-providers/

Secondary
- S1 https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json (LiteLLM price map, fetched 2026-12-21)
- S2 https://claude.com/resources/articles/claude-platform-on-aws and https://aws.amazon.com/blogs/machine-learning/introducing-claude-platform-on-aws-anthropics-native-platform-through-your-aws-account/ (search metadata only, dated 2026-05-11)
- S3 https://www.infoq.com/news/2026/12/aws-reinvent-2026-highlights/ (search snippet) | S4 https://mactores.com/pov/amazon-bedrock-pricing (search snippet)

---

## 1. Summary
1. Current Claude on Bedrock: Opus 5.6 and Sonnet 5.6 launched 2026-12-21 (anthropic.claude-opus-5-6 / -sonnet-5-6, no date suffix, CRIS-only: us./global., Sonnet also in.). Haiku 5.5 (2026-10-07) is the current Haiku; Fable 5.2 (2026-11-09) is a frontier tier; Mythos 5.x is gated. All have 1M context and 128K output. [V A2-A6, B2]
2. On Opus/Sonnet 5.6 and Fable 5.2, adaptive thinking is always on (effort low..max). Only temperature 1.0, top_p 0.99 or neither is accepted, with no top_k. tool_choice is auto or none only. Thinking blocks are bound to the model and AWS account. [V A3, A4, A6]
3. On bedrock-runtime, output tokens burn 10x quota on Claude 5.x and GPT-5.6, and each request reserves input + max_tokens at start. [V F3, A3-A6]
4. Opus 5.6 and Fable 5.2 require data retention mode aws_review: up to 30 days, possible human review by AWS. Only ZDR- or EFS-approved customers are exempt, contradicting "Bedrock never stores prompts". [V A3, A6, B2]
5. 19 providers and 100+ models, now including OpenAI GPT-6.x/5.6, xAI Grok, Z.AI GLM, Kimi K3, Gemma 4 and Nemotron 3. Amazon Ergo-1.0 is open-weight (1.1T MoE), GA 2026-12-01, $1/$3 on global. [V A1, O1, E1, B1]
6. Now Legacy, EOL 2027-03-30: Llama 4, Llama 3.3, DeepSeek R1/V3.1, Qwen3 Coder, Devstral 2, Kimi K2 Thinking. Sonnet 4.5 EOL 2027-04-08, Opus 4.5 2027-05-23, Opus 4.1 2027-01-08. Sonnet 4 has been EOL since 2026-10-14. [V L2]
7. bedrock-runtime (recommended) serves Converse/Invoke plus OpenAI Chat Completions/Responses (/openai/v1) and Anthropic Messages (/anthropic). bedrock-mantle adds server-side tools and background inference but has no CRIS, Guardrails or IPR. Price is the same on both. [V F5]
8. Global CRIS is about 10% cheaper than geo profiles (Ergo: $1.00 vs $1.10 input). Opus 5.6 has no eu. profile. [V F8, E1, A3]
9. IPR supports no Claude model (Nova/Llama only). re:Invent 2026 added smart routing and Bedrock Gateway with per-user dollar budgets, both gated preview. [V F7, B1]
10. Claude Platform on AWS is the Anthropic-operated Claude API (aws-external-anthropic.{region}.api.aws) with IAM auth and Marketplace billing, and Anthropic is the data processor. On Bedrock, AWS is the processor. GA about 2026-05-11. [V C1] [S S2]

---

## 2. Detailed findings

### 2.1 Catalog by provider (agent-relevant)
- The index lists 19 providers: AI21, Amazon, Anthropic, Cohere, DeepSeek, Google, Luma, Meta, MiniMax, Mistral, Moonshot, NVIDIA, OpenAI, Qwen, Stability, TwelveLabs, Writer, xAI, Z.AI [V A1]. "More than 100 models" [V B1].
- The index is not a lifecycle list. It still links Sonnet 4, Command R/R+ and Claude 3 Haiku, which are EOL in all or most Regions [V A1, L2].
- The index also lags provider pages: O1 lists GPT-6.3 Astra, A1 does not [V O1].

| Provider | Models listed | Lifecycle notes [V L2 unless noted] |
| --- | --- | --- |
| Anthropic | Opus 5.6, Sonnet 5.6, Fable 5.2, Mythos 5.2 (gated), Haiku 5.5, Sonnet 5.5, Opus 5.5, Fable 5.1, Mythos 5.1, Opus 5, Sonnet 5, Mythos 5, Fable 5, Opus 4.8/4.7/4.6, Sonnet 4.6, Haiku 4.5, Opus 4.5, Sonnet 4.5, Sonnet 4, Opus 4.1, Claude 3 Haiku [V A1, A2] | Opus 4.5: Legacy 2026-11-23, EOL 2027-05-23. Sonnet 4.5: Legacy 2026-10-08, EOL 2027-04-08 (GovCloud 2026-10-27 / 2027-04-27). Opus 4.1: Legacy 2026-07-08, EOL 2027-01-08 (us-east-1/2, us-west-2). Sonnet 4: EOL 2026-10-14. Claude 3 Haiku: EOL 2026-09-10 (main Regions), 2026-11-13/27 (others) |
| Amazon | Ergo-1.0, Nova 2 Lite, Nova 2 Sonic, Nova 2.5 Sonic, Nova Micro/Lite/Pro (v1), Nova Multimodal Embeddings, Titan Text Embeddings V2, Titan Multimodal Embeddings G1 [V N1] | Nova Sonic v1: EOL 2026-09-14. Nova Canvas/Reel: EOL 2026-09-30 |
| OpenAI | GPT-6.3/6.2 Astra, GPT-6.2 Sol, GPT-6 Astra, GPT-6.1 Sol/Terra, GPT-6 Sol/Luna, GPT-5.6 Sol/Terra/Luna, GPT-5.5, GPT-5.4, gpt-oss-120b/20b, GPT OSS Safeguard 120B/20B, Daybreak Blue/Red security models (approval needed) [V O1] | All work with Responses and Chat Completions on mantle [V O1]. GPT-6.1 Sol follows OpenAI first-party deprecation terms; no Bedrock minimum-availability date [V L1] |
| Meta | Llama 4 Maverick 17B, Llama 4 Scout 17B, Llama 3.3 70B, 3.2, 3.1, 3 | Llama 4 Maverick/Scout and 3.3 70B: Legacy 2026-09-30, EOL 2027-03-30. Llama 3.1 405B and the 3.2 family are in the EOL section |
| Mistral | Mistral Large 3, Mistral Large, Magistral Small 2509, Devstral 2 123B, Ministral 14B 3.0, Ministral 3 8B/3B, Mistral Small, Pixtral Large, Voxtral, Mistral 7B, Mixtral 8x7B | Devstral 2: Legacy 2026-09-30, EOL 2027-03-30. Mistral 7B, Mixtral, Voxtral: Legacy |
| DeepSeek | V3.2, V3.1, R1 | R1, V3.1: Legacy 2026-09-30, EOL 2027-03-30. V3.1 IDs: deepseek.v3-v1:0 (runtime), deepseek.v3.1 (mantle) |
| Qwen | Qwen3 235B A22B 2507, Qwen3 32B, Coder 480B A35B, Coder Next, Next 80B A3B, VL 235B A22B, Coder 30B A3B | Coder 30B/480B: Legacy 2026-09-30, EOL 2027-03-30 |
| Moonshot | Kimi K3.1 Pro - Highspeed, K3, K2.5, K2 Thinking | K2 Thinking: Legacy 2026-09-30, EOL 2027-03-30 |
| MiniMax | M2.5, M2.1, M2 | M2, M2.1: Legacy (dates not captured) |
| xAI / Z.AI | Grok 4.7, 4.6, 4.3 / GLM 5.4, 5.3, 5, 4.7, 4.7 Flash [V A1] | cards not read |
| Google | Gemma 4 31B, 26B-A4B, E2B; Gemma 3 12B/27B/4B. No Gemini [V A1] | Gemma 3: Legacy |
| NVIDIA | Nemotron 3 Super 120B, Nano 3 30B, Nano 12B v2 VL, Nano 9B v2 | Nano v2: Legacy |
| Writer | Palmyra X5, X4, Vision 7B | X4: Legacy 2026-09-09, EOL 2027-03-09. X5: Legacy 2026-09-21, EOL 2027-03-21 |
| Cohere | Command R, R+, Embed v4, Embed English/Multilingual, Rerank 3.5 | Command R/R+: EOL 2026-08-19 |
| AI21 / TwelveLabs | Jamba 1.5 Large/Mini / Pegasus v1.5, v1.2, Marengo Embed 3.0, 2.7 [V A1] | Jamba: Legacy |

### 2.2 Claude family details on Bedrock

| Model | Base ID / profiles | Launch, lifecycle | Ctx / out | Thinking |
| --- | --- | --- | --- | --- |
| Opus 5.6 | anthropic.claude-opus-5-6; us., global. (+GovCloud geo). No In-Region; no eu./apac. | 2026-12-21; Active; EOL no sooner than 2027-12-21; 6-month Legacy | 1M / 128K | Always on; effort low..max, default medium; cutoff Oct 2026 [V A3] |
| Sonnet 5.6 | anthropic.claude-sonnet-5-6; us., in., global. No In-Region | 2026-12-21; EOL >= 2027-12-21 | 1M / 128K | As Opus 5.6; cutoff Oct 2026 [V A4] |
| Fable 5.2 | anthropic.claude-fable-5-2; us., global. | 2026-11-09; EOL >= 2027-11-09 | 1M / 128K | Always on; default high; cutoff Jun 2026 [V A6] |
| Haiku 5.5 | anthropic.claude-haiku-5-5; In-Region + us., ca., eu., au., jp., in., global.; also mantle /anthropic/v1/messages | 2026-10-07; EOL >= 2027-10-07 | 1M / 128K | On by default, can be disabled (effort then capped at high); cutoff Jun 2026 [V A5] |

- Other IDs [V F1, L2]:
  - Without a date suffix: anthropic.claude-sonnet-5-5, -opus-5-5, -opus-5, -sonnet-5, -opus-4-8, -opus-4-7, -sonnet-4-6, and anthropic.claude-opus-4-6-v1.
  - With a date suffix: anthropic.claude-haiku-4-5-20251001-v1:0, -opus-4-5-20251101-v1:0, -sonnet-4-5-20250929-v1:0.
- Sampling:
  - Opus 5.6, Sonnet 5.6, Fable 5.2: temperature 1.0 or top_p 0.99, or neither. top_k is not supported [V A3, A4, A6].
  - The Haiku 5.5 card has no sampling line [V A5].
  - In Oct 2026 tests, 5.5 models returned ValidationException "temperature is deprecated for this model" [M].
  - Safe default: send no sampling parameters.
- Disabling thinking: only Haiku 5.5 allows it [V A5]. Haiku 5.5 takes {"thinking":{"type":"disabled"}}. Sonnet 5.5 rejects that and takes {"thinking":{"type":"between_tools"}} [M].
- Preserved thinking: thinking blocks are bound to the model and the conversation prefix. Replay earlier turns unchanged, or the request returns 400. On 5.6 and Haiku 5.5 the blocks are also bound to the AWS account [V A3, A5].
- Tool use on 5.6 and Fable 5.2 (runtime) [V A3, A4]:
  - Client tools: tool_choice auto or none only.
  - Server-side: tool search only (regex, BM25).
  - Client tool types: computer_toolset_20260801, browser_toolset_20260801, bash_20250124, text_editor_20250728, memory_20250818. computer_20251124 is not supported.
  - Compaction betas: compact-2026-09-04, compact-2026-01-12.
- APIs on runtime: Messages, Converse, Invoke. No Responses or Chat Completions [V A3, A4].
  - The Anthropic SDK works with base_url https://bedrock-runtime.us-east-1.amazonaws.com/anthropic and a Bedrock API key [V A4].
- Features on 5.6 [V A3, A4]:
  - Supported: Guardrails, Knowledge Bases, Agents, Flows, computer use, structured outputs, application inference profiles, batch.
  - Not supported: IPR, Count tokens, implicit caching.
- Service tiers: Standard only (no Priority, Flex or Reserved) on Opus 5.6, Sonnet 5.6, Fable 5.2 and Haiku 5.5 [V A3-A6].
- Fallback credit (beta, fallback-credit-2026-07-01): retry a refused request on a listed fallback model and pay cache-read instead of cache-write rates for the cached prefix [V A3, A4, A6].
  - Opus 5.6 -> Opus 5.5, 5, 4.8. Sonnet 5.6 -> Sonnet 5.5, 5. Fable 5.2 -> Opus 5, 4.8.
- Refusals return HTTP 200 with stop_reason "refusal" [V A2]:
  - Billed before any output when stop_details.category is bio, frontier_llm or reasoning_extraction. Not billed for cyber, cryptanalysis, general_harms or null.
  - A mid-stream refusal bills the input plus the output already streamed. The request always counts against quota.
  - Asking the model to print its reasoning in text triggers reasoning_extraction.
- Billing: AWS Marketplace, shown under the provider in Cost Explorer, not under Bedrock [V A3].

### 2.3 Amazon models
- Ergo-1.0: amazon.ergo-1.0, with us.amazon.ergo-1.0 and global.amazon.ergo-1.0; no In-Region [V E1].
  - Launched 2026-12-01, with "at least 45-day EOL notice".
  - MoE with 1.1T total and 55B active parameters; 400+ output tok/s. Context 1M, max output 131,072. Text only. Knowledge cutoff Jun 2026.
  - APIs: Responses, Chat Completions, Converse, InvokeModel (runtime).
  - Reasoning effort is fixed: low..max are accepted but ignored, and "none" returns 400.
  - Supported: implicit and explicit caching (30-minute TTL), client tools, web-search server tool, structured outputs, Guardrails, batch, application inference profiles.
  - Not supported: Knowledge Bases, IPR, Count tokens.
  - Runs with ZDR and Zero Operator Access. Weights on Hugging Face as Amazon-FMR/Ergo.
  - Works with Claude Code (needs a LiteLLM proxy), Codex, Kiro and OpenCode.
- Nova 2 Lite: amazon.nova-2-lite-v1:0, with us., eu., jp. and global. profiles [V N2].
  - Launched 2025-12-02. Its "EOL no sooner than 2026-12-02" date has passed and it is still Active.
  - Context 1M, max output 64K. Reasoning is off by default (reasoningConfig, effort low/medium/high). Cutoff Oct 2025.
  - Input: text, image, video. Client tools supported.
  - No structured outputs and no mantle. Tiers: Standard, Priority, Flex.
- Nova 2 Sonic and Nova 2.5 Sonic are speech-to-speech. 2.5 adds better reasoning, instruction following and tool calling for voice agents [V N1].
- Nova v1 Micro/Lite/Pro are still listed, GA for prompt caching, and absent from the Legacy list [V N1, F1, L2].
- Nova 2 Pro: no card on N1 [V N1]. S1 lists amazon.nova-2-pro-preview-20251202-v1:0 [S S1]. Status [U].
- Nova Premier, Nova 2 Omni, Nova Act, Nova Forge: on neither A1 nor N1. No other source checked [U].
- Embeddings and rerank: Nova Multimodal Embeddings (text, image, video), Titan Text Embeddings V2 [V N1]. Cohere Embed v4 and Rerank 3.5, TwelveLabs Marengo Embed 3.0 [V A1].

### 2.4 Other providers (cards read)
- gpt-oss-120b [V O2]:
  - Launched 2025-08-05; Active. Context 128K, max output 16K. Reasoning on by default (low/medium/high). Text only.
  - Runtime: openai.gpt-oss-120b-1:0 with Chat Completions, Converse and Invoke (no Responses).
  - Mantle: openai.gpt-oss-120b with Responses and Chat Completions, base path /v1 (not /openai/v1).
  - In-Region in many Regions. No global profile; a us-gov. profile exists. Tiers: Standard, Priority, Flex.
- GPT-6.x and GPT-5.6 [V F1, F3, B1]:
  - Implicit caching. GPT-5.6 and later also support explicit caching via prompt_cache_breakpoint (30-minute TTL); Converse cannot do explicit caching for them.
  - GPT-5.6 Sol/Terra/Luna output burndown is 10x.
  - Daybreak security models arrived 2026-12-01.

### 2.5 Endpoints, APIs, Converse tool use
- bedrock-runtime.{region}.amazonaws.com (recommended) [V F5]:
  - InvokeModel, Converse/ConverseStream, Chat Completions and Responses at /openai/v1, Messages.
  - Only here: CRIS, Guardrails, IPR, application inference profiles, request metadata tagging.
- bedrock-mantle.{region}.api.aws [V F5]:
  - Responses, Chat Completions, Messages.
  - Only here: server-side and pre-configured tools (web search is on both), background Responses, Projects, Workspaces.
  - IAM action: bedrock-mantle:CreateInference. Throughput is managed by queue-based scheduling instead of fixed RPM/TPM.
- Both endpoints run the same Mantle engine at the same per-token price [V F5].
- Responses API on runtime: synchronous only (background=true returns 400). No server-side tools except web search. Default project only. Usage is attributed by IAM principal only, and naming an application inference profile returns 400 [V F5].
- Converse ToolChoice is a union of auto (default), any (at least one tool, no text) and tool (a named tool). The doc says the named-tool option works only on "Claude 3 and Nova", which is stale. There is no "none" member [V F12]. Since Claude 5.6 allows only auto or none, do not send any or tool to it [V A3].
- Converse response [V F11]:
  - stopReason values: end_turn, tool_use, max_tokens, stop_sequence, guardrail_intervened, content_filtered, malformed_model_output, malformed_tool_use, model_context_window_exceeded.
  - Usage fields: inputTokens, outputTokens, totalTokens, cacheReadInputTokens, cacheWriteInputTokens. The response also returns serviceTier and performanceConfig.latency.
- toolUse/toolResult block shapes and parallel tool calls [U]: D + tool-use.html was not fetched. The earlier documented shape, unverified today: assistant toolUse {toolUseId, name, input}, then user toolResult {toolUseId, content, status}.
- Structured outputs [V F4]:
  - Converse uses outputConfig.textFormat. Claude InvokeModel uses output_config.format (output_format is deprecated). Open-weight models use response_format. Strict tools use "strict": true.
  - Supports a subset of JSON Schema Draft 2020-12. A new schema compiles once (up to ~90 s), so set the client read timeout to >= 120 s. Compiled grammars are cached for 24 h.
  - Every object needs additionalProperties: false. Limits: 12 optional and 16 union-typed properties.
  - Opus/Sonnet 5.6 have no limit on optional or union properties, and allow 256 strict tools and 500 properties.
  - Cannot be combined with Anthropic citations (400). Works with CRIS and batch.
  - Supported on Claude 5.x and Ergo, not on Nova 2 Lite [V A3, E1, N2]. Launch date [U].

### 2.6 Thinking and effort
- Opus/Sonnet 5.6: always on, default effort medium. Fable 5.2: default high. Haiku 5.5: can be disabled, with effort capped at high [V A3-A6].
- Ergo effort is fixed [V E1]. Nova 2 Lite has reasoningConfig, off by default [V N2]. gpt-oss reasoning is on by default [V O2].
- Converse returns reasoningContent blocks next to text. Allow about 4096 maxTokens [M].
- Guardrails do not evaluate reasoning blocks [V F10].

### 2.7 Prompt caching [V F1 unless noted]

| Model | Min tokens/checkpoint | Max | TTL | Fields |
| --- | --- | --- | --- | --- |
| Claude 5.x (Opus 5.6/5.5/5, Sonnet 5.6/5.5, Haiku 5.5, Fable, Mythos) | 512 | 4 | 5 min, 1 h | system, messages, tools |
| Opus 4.8, Sonnet 5, Sonnet 4.6 | 1,024 | 4 | 5 min, 1 h | system, messages, tools |
| Opus 4.7/4.6/4.5, Haiku 4.5 | 4,096 | 4 | 5 min, 1 h | system, messages, tools |
| GPT-6.1 Sol, GPT-6 Astra/Sol/Luna, GPT-5.6 Sol/Terra/Luna | 1,024 | 4 writes | 30 min | prompt_cache_breakpoint (Responses, Chat Completions, Invoke); not Converse |
| Nova 2 Lite, Nova Pro/Lite/Micro | 1K (max 20K cached) | 4 | 5 min | system, messages |
| Ergo-1.0 | 1,024 | 4 | 30 min | system, tools [V E1] |

- Implicit caching is best effort. Explicit caching uses cachePoint (Converse) or cache_control (Invoke/Messages). The TTL resets on each hit, and a hit is never guaranteed: check the usage fields.
- 1 h TTL: add "ttl": "1h" to cachePoint. Sending ttl to a 5-minute-only model can return ValidationException. 1 h entries must come before 5 min entries.
- Anthropic automatic caching: one top-level cache_control (in Converse, pass it in additionalModelRequestFields). Claude places the checkpoint and moves it forward each turn. Supported on Haiku 4.5, Sonnet 4.6, Opus 4.7/4.8/5/5.5/5.6, Sonnet 5/5.5/5.6, Haiku 5.5.
- Three input rates apply: cache write (can exceed the input price), cache read, and standard input. Nova implicit cache reuse is not billed as reads.
- Cache hits do not count against rate limits. Using caching with CRIS can raise cache writes.

### 2.8 Service tiers, CRIS, batch, latency
- Reserved tier [V F2]:
  - Reserve input and output TPM separately for 1 or 3 months, at a fixed price per 1K TPM billed monthly, through the account team.
  - Excess traffic overflows to Standard. Target uptime 99.5%. Minimums: 100,000 input TPM and 10,000 output TPM.
  - Size it from InputTokenCount + CacheWriteInputTokens.
- Priority is the fastest, at a premium. Standard is the default. Flex gives a discount for latency-tolerant work; the doc lists agentic workflows as a fit [V F2].
- service_tier values: reserved, priority, default, flex. Priority, default and flex share the on-demand quota. CloudWatch dimensions: ServiceTier and ResolvedServiceTier [V F2].
- Tier percentages [U]: not on F2, and P1 is dynamic. S4 says Flex and batch cost half [S S4].
- Tiers per model:
  - Claude 5.x: Standard only [V A3].
  - Nova 2 Lite and gpt-oss-120b: Standard, Priority, Flex [V N2, O2].
  - Ergo: Standard, Flex and Batch at the same rate, so Flex gives no discount [V E1].
- Batch is 50% cheaper than on-demand for select models [V P1, B2].
- CRIS [V F8]:
  - Geo profiles use standard pricing. Global is about 10% cheaper.
  - There is no routing fee; the price follows the source Region. Traffic can reach Regions not enabled in the account.
  - Data stays on the AWS network. CloudTrail shows additionalEventData.inferenceRegion.
  - Inference profiles do not support Provisioned Throughput.
  - Destinations depend on the source Region. For example, us.anthropic.claude-opus-5-6 called from us-east-1 goes to us-east-1, us-east-2 or us-west-2; check with GetInferenceProfile [V A3].
- Latency-optimized inference: performanceConfig.latency appears in responses [V F11]. Supported models [U].

### 2.9 Quotas and burndown [V F3]
- At request start, Bedrock deducts input + max_tokens. The amount is adjusted during generation. At the end it settles on InputTokenCount + CacheWriteInputTokenCount + OutputTokenCount x burndown and refunds the rest.
- Cache reads are excluded from the quota count. Billing covers actual tokens only.
- Burndown is 10x for Opus 5.6, Sonnet 5.6, Haiku 5.5, Fable 5.2 [V A3-A6] and GPT-5.6 Sol/Terra/Luna. Other models are 1:1 unless the card says otherwise. The doc example still uses Sonnet 4 at 5x.
- Mantle-only models have separate input and output quotas and no burndown.
- Limits are TPM per model and TPD per account. TPD is estimated from on-demand prices.

### 2.10 API keys and IAM
- Short-term keys: valid up to 12 h or the session length, usable only in the Region that issued them, and they inherit the principal's permissions. Recommended for production [V F6].
  - Generators: Python aws-bedrock-token-generator (provide_token), JS @aws/bedrock-token-generator, Java software.amazon.bedrock:aws-bedrock-token-generator.
- Long-term keys create an IAM user with a service-specific credential. Exploration only [V F6].
- Pass the key in env var AWS_BEARER_TOKEN_BEDROCK or as `Authorization: Bearer` [V F6].
- Policy controls [V F6]:
  - Actions bedrock:CallWithBearerToken and bedrock-mantle:CallWithBearerToken.
  - Condition key bedrock:bearerTokenType (SHORT_TERM/LONG_TERM).
  - iam:ServiceSpecificCredentialAgeDays caps key age.
- Inference profiles in a policy [V F9]:
  - An inference-profile Resource also needs the foundation-model ARN in each destination Region.
  - Global profiles need the region-less ARN arn:aws:bedrock:::foundation-model/<id>.
  - bedrock:InferenceProfileArn restricts direct model use.
  - To block global routing, Deny where aws:RequestedRegion = "unspecified".

### 2.11 Routing, budgets, gateways
- IPR [V F7]:
  - Supported models: Nova Lite, Nova Pro, Llama 3.1 70B/8B, Llama 3.3 70B. No Claude.
  - Exactly 2 models from the same family. Routing uses predicted response-quality difference against a fallback model. English only. Runtime only [V F5].
  - The page's CLI example still uses a Claude Sonnet 4.5 ID, which is stale.
  - Not supported on Claude 5.6 or Ergo [V A3, E1]. Llama 3.3 70B is Legacy [V L2].
- Smart routing in Bedrock (gated preview) [V B1]:
  - Routes by task complexity and cost/quality goals. Claims 40-50% lower cost at comparable quality; Monday.com reported 57% lower.
  - Shadow mode lets you test on live traffic. Anthropic and OpenAI models only.
- Bedrock Gateway (gated preview) [V B1]:
  - Users sign in through Okta, Entra ID or IAM.
  - Per-user and per-group model access, with dollar budgets that stop requests before the model call.
  - CloudTrail logging, multi-account, managed by AWS.
- Strands [V ST1]:
  - aux_model sends side calls (summaries, memory extraction, classifiers, judges) to a cheaper model. Precedence: the component's own model, then aux_model, then agent.model.
  - The docs also mention a ModelRouter.

### 2.12 Guardrails
- Policies [V F10]:
  - Content filters: Hate, Insults, Sexual, Violence, Misconduct, Prompt Attack.
  - Denied topics, word filters, sensitive-information filters (PII, regex), contextual grounding checks, Automated Reasoning checks.
- Classic and Standard tiers; Standard also covers code elements. Use a guardrail inline (ID + version) or alone through the ApplyGuardrail API. Input tagging evaluates part of a prompt [V F10].
- The Converse trace carries contextualGroundingPolicy and automatedReasoningPolicy findings [V F11].
- Not available on mantle [V F5].
- New in previews [V B1]:
  - Stateful guardrails (gated preview) use the system prompt and session history, and check risky tool calls before they run.
  - AgentCore policy accepts third-party guardrails: Check Point, Netskope, Rubrik, SentinelOne, Zscaler.

### 2.13 Lifecycle policy
- Models launched on or after 2026-09-07 get an "EOL no sooner than" date and a Legacy period of 6 months (most models) or 45 days. The EOL date is set when Legacy starts [V L1].
- During Legacy [V L1]:
  - New customers are blocked, and existing customers may lose access after 15 days of inactivity.
  - No new Provisioned Throughput or fine-tuning; existing custom deployments keep working.
- After EOL, requests fail and there is no auto-migration. Only the dates on the Bedrock card apply. Read the modelLifecycle field from GetFoundationModel or ListFoundationModels [V L1].
- Models launched before 2026-09-07 stay at least 6 months in Legacy. For EOL dates after 2026-02-01, "public extended access" starts after at least 3 months. State can differ by Region [V L2].

### 2.14 Data retention and privacy
- Covered Models (Opus 5.6, Fable 5.2) [V A3, A6, B2]:
  - Require retention mode aws_review, set with the Data Retention API on the account or project.
  - Retention lasts up to 30 days, and flagged traffic may get human review by AWS personnel inside the AWS boundary.
- Opus 5.6 with mode none or default is allowed only for ZDR-approved accounts [V A3, B2].
  - Enterprise Frontier Safeguards (EFS) keep copies in the customer's own S3 bucket and allow Opus 5.6 with ZDR.
  - In GovCloud, Opus 5.6 is offered only with ZDR, to customers eligible for EFS.
- Ergo: ZDR plus Zero Operator Access, and data is never used for training [V E1].
- The general Bedrock statement "no training on your data, providers have no access" [U]: the data-protection page was not fetched. Do not quote it for Covered Models without the aws_review caveat.

### 2.15 Customization
- Distillation, reinforcement fine-tuning, Custom Model Import and Marketplace models [U]: not fetched (tool budget). Verified only that Legacy models allow no new fine-tuning or PT [V L1], and that Ergo weights can be customized and self-hosted [V E1].

### 2.16 Outside Bedrock
- Claude Platform on AWS [V C1]:
  - Anthropic runs the stack and processes inference data. AWS handles auth, billing (Marketplace, Claude Consumption Units) and identity metadata.
  - Base URL aws-external-anthropic.{region}.api.aws. The Claude API (/v1/{endpoint}) is unchanged except for the anthropic-workspace-id header (IDs start with wrkspc_).
  - IAM actions: aws-external-anthropic:CreateInference, plus sts:GetWebIdentityToken and sts:TagGetWebIdentityToken. Run `aws iam enable-outbound-web-identity-federation` first. API keys need aws-external-anthropic:CallWithBearerToken.
  - SDK client AnthropicAWS (beta). PrivateLink is supported. Capacity is separate from both the Claude API and Bedrock.
  - Features usually arrive the same day as on the Claude API (Managed Agents, Skills, code execution, Files, MCP connector betas). Spend limits are set in the Claude Console. Sign-up creates a new Anthropic org.
  - Workspaces created before 2026-09-18 00:00 UTC may process data outside AWS. ZDR is available on request. Covered Models need 30-day retention unless ZDR-qualified.
  - Choose Bedrock instead for FedRAMP High or when AWS must be the sole processor.
- Opus 5.6 and Sonnet 5.6 are also on Claude Platform on AWS in North America [V B2]. GA about 2026-05-11 [S S2].
- Other re:Invent 2026 options [V B1]:
  - Claude Managed Agents for Amazon Bedrock (preview): Anthropic's harness as a managed service, with data kept in AWS.
  - Bedrock Managed Agents for OpenAI (preview, Codex harness).
  - AWS AI Factories: Claude and OpenAI models through Bedrock in the customer's own data center.
- Self-hosting:
  - Ergo weights are on Hugging Face [V E1]. vLLM and SGLang recipes are claimed on amazonergo.io, which is not an AWS domain [S].
  - SageMaker AI endpoints, HyperPod, vLLM/SGLang on EKS, Ollama [U]: not fetched.
- Direct APIs (Anthropic, OpenAI/Responses, Gemini/Vertex, xAI, OpenRouter) [U]: not fetched.
  - Gemini is not on Bedrock and Grok is [V A1].
  - OpenRouter has provider.data_collection "deny" and zdr: true [M].

### 2.17 How Strands and LiteLLM connect [V ST1 unless noted]
- Strands providers:
  - First-party: Bedrock, Anthropic, OpenAI, OpenAI Responses, Google, Ollama, LiteLLM, Mistral, Llama API, llama.cpp, SageMaker, Writer, Cohere, Fireworks, Crusoe, Nebius, OVHcloud, OpenRouter, OrcaRouter, Vercel (TS), custom.
  - Community: vLLM, SGLang, xAI, NVIDIA NIM, MLX, CLOVA.
  - Prompt caching markers are written only for Bedrock, Anthropic, LiteLLM, llama.cpp and Vercel.
- For an unknown ID (such as an application inference profile ARN or a proxy alias), Strands assumes a 200K context. Set model_info.
- The Strands docs example uses "global.anthropic.claude-opus-5-20260301-v1:0", while Bedrock docs use anthropic.claude-opus-5 [V F1]. Verify IDs on the card.
- BedrockModel(additional_request_fields=...) passes Claude thinking settings [M].
- OpenAI SDK path: base_url https://bedrock-runtime.{region}.amazonaws.com/openai/v1 with a Bedrock API key [V E1, O2].
- Anthropic SDK path: /anthropic on runtime, or mantle /anthropic/v1/messages [V A4, A5].
- LiteLLM keeps bedrock and bedrock_mantle price keys [S S1]. Claude Code reaches Ergo through a LiteLLM proxy [V E1].

### 2.18 Model selection for multi-agent systems
- Anthropic Research system (orchestrator-worker) [V R1]:
  - An Opus 4 lead with Sonnet 4 subagents beat single-agent Opus 4 by 90.2% on an internal eval.
  - Token usage explained 80% of BrowseComp variance (95% with tool calls and model choice). Agents use about 4x chat tokens; multi-agent about 15x.
  - The lead runs 3-5 subagents in parallel, each with 3+ parallel tools, cutting research time by up to 90%. Prompted scaling: 1 agent / 3-10 calls (simple), 2-4 subagents / 10-15 calls (comparisons), 10+ subagents (complex).
  - LLM judge with a 0.0-1.0 rubric, starting from about 20 queries. Rainbow deployments. Synchronous subagents are a bottleneck. Coding fits less well (fewer parallel tasks).
- AWS guidance for 5.6: Opus 5.6 or Fable 5.2 as lead, with many parallel Sonnet 5.6 workers on routine steps [V B2].
- Guidance (my synthesis, not a sourced fact): lead = Opus 5.6/Fable 5.2; tool-heavy workers = Sonnet 5.6; bulk classify/extract/summarize = Haiku 5.5 (the only 5.x Claude with In-Region and eu.); cheap open-weight coding = Ergo/gpt-oss; side calls = Strands aux_model. Cascade: cheap model + strict structured output, escalate on validation failure. Pin model IDs per agent and alarm on Legacy notices.

### 2.19 Prices for the cost calculator (us-east-1 caller, USD per 1M tokens)
- P1 loads prices dynamically, so I could not read them. The only primary price is Ergo [V E1]. All other rows are from S1 (fetched 2026-12-21). S4 independently gives Sonnet 5.5 $2/$10 and Nova 2 Lite $0.30/$2.50, which matches S1.

| Model (profile) | Input | Output | Write 5m | Write 1h | Read | Tag |
| --- | --- | --- | --- | --- | --- | --- |
| Claude Opus 5.6 (global. / us.) | 4.00 / 4.40 | 20.00 / 22.00 | 5.00 / 5.50 | 8.00 / 8.80 | 0.20 / 0.22 | [S S1] |
| Claude Sonnet 5.6 (global. / us.) | 2.00 / 2.20 | 10.00 / 11.00 | 2.50 / 2.75 | 4.00 / 4.40 | 0.10 / 0.11 | [S S1] |
| Claude Haiku 5.5 (global.) | 0.10 | 0.50 | 0.125 | 0.20 | 0.01 | [S S1] looks low, check |
| Claude Fable 5.2 (global.) | 8.00 | 40.00 | 10.00 | 16.00 | 0.20 | [S S1] |
| Amazon Ergo-1.0 (global. / us.) | 1.00 / 1.10 | 3.00 / 3.30 | 1.25 / 1.375 (30 min) | n/a | 0.03 / 0.033 | [V E1] |
| Nova 2 Lite (global. / us.) | 0.30 / 0.33 | 2.50 / 2.75 | 0 | n/a | 0.075 / 0.0825 | [S S1] |
| Nova 2 Pro preview | 1.25 | 10.00 | 0 | n/a | 0.3125 | [S S1] |
| Llama 4 Maverick (Legacy) | 0.24 | 0.97 | - | - | - | [S S1] |
| gpt-oss-120b (In-Region) | 0.15 | 0.60 | - | - | - | [S S1] |
| DeepSeek V3.2 | 0.62 | 1.85 | - | - | - | [S S1] |
| Qwen3 235B A22B 2507 | 0.22 | 0.88 | - | - | - | [S S1] |
| Mistral Large 3 | 0.50 | 1.50 | - | - | - | [S S1] |
| Kimi K3 (global.) | 3.00 | 15.00 | 3.75 | - | 0.30 | [S S1] |
| GPT-6 Sol / GPT-6 Luna (global.) | 2.00 / 0.10 | 10.00 / 0.50 | 2.50 / 0.125 | - | 0.20 / 0.01 | [S S1] |

- Pattern: us. price = global + 10% for every CRIS model in S1, and Ergo's primary prices match this [V E1, F8].
- In S1, Claude cache writes are 1.25x input (5 min) and 2x input (1 h). Cache reads are inconsistent: 5% (5.6), 10% (Haiku 5.5), 2.5% (Fable 5.2). Confirm in the console or the Pricing Calculator before publishing.

---

## 3. Numbers, IDs, limits and prices (verified only)

| Fact | Value | Source | Checked |
| --- | --- | --- | --- |
| Current Opus | Claude Opus 5.6, anthropic.claude-opus-5-6, launched 2026-12-21 | A3 | 2026-12-21 |
| Opus 5.6 profiles | us.anthropic.claude-opus-5-6, global.anthropic.claude-opus-5-6; no In-Region | A3 | 2026-12-21 |
| Sonnet 5.6 profiles | us., in., global. on anthropic.claude-sonnet-5-6 | A4 | 2026-12-21 |
| Haiku 5.5 profiles | us., ca., eu., au., jp., in., global. + In-Region | A5 | 2026-12-21 |
| Fable 5.2 profiles | us., global. on anthropic.claude-fable-5-2 | A6 | 2026-12-21 |
| Claude 5.x context / output | 1M / 128K; effort low, medium, high, xhigh, max | A3-A6 | 2026-12-21 |
| Sampling (5.6, Fable 5.2) | temperature 1.0 or top_p 0.99 or unset; no top_k | A3, A4, A6 | 2026-12-21 |
| tool_choice on 5.6 | auto, none | A3, A4 | 2026-12-21 |
| Output burndown 10x | Opus 5.6, Sonnet 5.6, Haiku 5.5, Fable 5.2, GPT-5.6 Sol/Terra/Luna | F3, A3-A6 | 2026-12-21 |
| Quota at request start | input + max_tokens | F3 | 2026-12-21 |
| Sonnet 4 / Sonnet 4.5 / Opus 4.5 / Opus 4.1 EOL | 2026-10-14 / 2027-04-08 / 2027-05-23 / 2027-01-08 | L2 | 2026-12-21 |
| Llama 4, Llama 3.3, DeepSeek R1/V3.1, Qwen3 Coder, Devstral 2, Kimi K2 Thinking | Legacy 2026-09-30, EOL 2027-03-30 | L2 | 2026-12-21 |
| Lifecycle policy | from 2026-09-07; Legacy 6 months or 45 days; 15-day inactivity loss | L1 | 2026-12-21 |
| Ergo-1.0 | amazon.ergo-1.0; us./global.; 1.1T/55B; 1M ctx; 131,072 out; 2026-12-01 | E1 | 2026-12-21 |
| Ergo price global / us. | $1.00 / $1.10 in; $3.00 / $3.30 out; read $0.03 / $0.033; write $1.25 / $1.375 | E1 | 2026-12-21 |
| Nova 2 Lite | amazon.nova-2-lite-v1:0; 1M ctx; 64K out; us./eu./jp./global. | N2 | 2026-12-21 |
| gpt-oss-120b | openai.gpt-oss-120b-1:0 (runtime) / openai.gpt-oss-120b (mantle); 128K; 16K out | O2 | 2026-12-21 |
| Cache minimum tokens | 512 Claude 5.x; 1,024 Opus 4.8/Sonnet 5/Sonnet 4.6/GPT/Ergo; 4,096 Opus 4.5-4.7/Haiku 4.5; 1K Nova | F1 | 2026-12-21 |
| Cache TTLs; checkpoints | Claude 5 min/1 h; GPT-5.6+ and Ergo 30 min; Nova 5 min; max 4 | F1, E1 | 2026-12-21 |
| Global vs geo CRIS | global about 10% cheaper | F8 | 2026-12-21 |
| Batch | 50% below on-demand (select models) | P1, B2 | 2026-12-21 |
| Reserved tier | min 100,000 input / 10,000 output TPM; 1 or 3 months; 99.5% target | F2 | 2026-12-21 |
| service_tier values | reserved, priority, default, flex | F2 | 2026-12-21 |
| Short-term API key | up to 12 h; one Region | F6 | 2026-12-21 |
| Structured output limits | 12 optional, 16 union (5.6: none, 256 strict tools, 500 props); compile up to ~90 s; cache 24 h | F4 | 2026-12-21 |
| IPR models | Nova Lite, Nova Pro, Llama 3.1 70B/8B, Llama 3.3 70B | F7 | 2026-12-21 |
| stopReason values | end_turn, tool_use, max_tokens, stop_sequence, guardrail_intervened, content_filtered, malformed_model_output, malformed_tool_use, model_context_window_exceeded | F11 | 2026-12-21 |
| Claude Platform on AWS URL | aws-external-anthropic.{region}.api.aws | C1 | 2026-12-21 |
| Multi-agent result | Opus 4 lead + Sonnet 4 subagents +90.2% vs single Opus 4; about 15x chat tokens | R1 | 2026-12-21 |

---

## 4. Timeline 2025-2026

| Date | What | Source |
| --- | --- | --- |
| 2025-08-05 | gpt-oss-120b on Bedrock | [V O2] |
| 2025-12-02 | Nova 2 Lite launch | [V N2] |
| 2026-02-19 | Command R/R+ Legacy (EOL 2026-08-19) | [V L2] |
| 2026-03-10 | Claude 3 Haiku Legacy, main Regions (EOL 2026-09-10) | [V L2] |
| 2026-03-13 / 03-30 | Nova Sonic v1 Legacy (EOL 09-14) / Nova Canvas, Reel Legacy (EOL 09-30) | [V L2] |
| 2026-04-14 | Claude Sonnet 4 Legacy (EOL 2026-10-14) | [V L2] |
| 2026-05-11 | Claude Platform on AWS GA | [S S2] |
| 2026-07-08 | Claude Opus 4.1 Legacy (EOL 2027-01-08) | [V L2] |
| 2026-09-07 | New lifecycle policy starts | [V L1] |
| 2026-09-09 / 09-21 | Palmyra X4 / X5 Legacy (EOL 2027-03-09 / 03-21) | [V L2] |
| 2026-09-18 | Claude Platform on AWS: newer workspaces processed on AWS | [V C1] |
| 2026-09-30 | Llama 4, Llama 3.3 70B, DeepSeek R1/V3.1, Devstral 2, Kimi K2 Thinking, Qwen3 Coder Legacy (EOL 2027-03-30) | [V L2] |
| 2026-10-07 | Claude Haiku 5.5 launch | [V A5] |
| 2026-10-08 | Claude Sonnet 4.5 Legacy (EOL 2027-04-08) | [V L2] |
| 2026-10-10 to 10-15 | Claude 3/3.5/3.7 Sonnet, 3 Haiku Legacy in remaining Regions (EOL 11-13 / 11-27) | [V L2] |
| 2026-11-09 | Claude Fable 5.2 launch | [V A6] |
| 2026-11-23 | Claude Opus 4.5 Legacy (EOL 2027-05-23) | [V L2] |
| 2026-11-30 to 12-04 | AWS re:Invent 2026 | [S S3] |
| 2026-12-01 | Amazon Ergo-1.0 GA (open weights); Daybreak Blue/Red GPT-6 models on Bedrock | [V E1, B1] |
| 2026-12 (re:Invent) | Bedrock Gateway, smart routing, stateful guardrails (gated previews); Claude Managed Agents for Bedrock (preview); AI Factories with Claude/OpenAI; AgentCore cost visibility; Strands Stash, Strands Box | [V B1] |
| 2026-12-21 | Claude Opus 5.6, Sonnet 5.6 on Bedrock and Claude Platform on AWS | [V A3, A4, B2] |

---

## 5. Misconceptions and gotchas
1. A large or default max_tokens reserves quota up front (input + max_tokens), which throttles concurrency. Size it near the real output [V F3].
2. On Claude 5.x and GPT-5.6, 1 output token = 10 quota tokens. Quota math carried over from Claude 4 is off by 2x or more [V F3, A3].
3. 5.6 and Fable 5.2 accept temperature 1.0 only, so frameworks that send 0.7 by default get a 400. Send no sampling params [V A3] [M].
4. Do not force tools on 5.6: tool_choice any and tool are unsupported, and Converse has no "none" member [V A3, F12].
5. Thinking cannot be turned off on Opus/Sonnet 5.6 or Fable 5.2. Budget output tokens for reasoning [V A3, A6].
6. Thinking blocks are bound to the model, the prefix and the account. In handoffs or fallbacks, do not replay one model's thinking into another model's history, and do not edit earlier turns. Either gives a 400 [V A3, A5].
7. Opus 5.6 and Fable 5.2 fail until you set retention mode aws_review, which means retention plus possible human review. Brief security first [V A3, A6].
8. EU residency: Opus 5.6 has only us. and global. profiles. Haiku 5.5 and Nova 2 Lite have eu. profiles [V A3, A5, N2].
9. IAM for a CRIS profile needs the profile ARN plus the foundation-model ARN in every destination Region (region-less for global). SCPs must allow "unspecified" [V F9, F8].
10. The catalog index still lists EOL models. Check the card's lifecycle or modelLifecycle [V A1, L2, L1].
11. Rarely used agents on Legacy models can lose access after 15 days without traffic, before EOL [V L1].
12. New models may get only a 45-day Legacy period (Ergo). GPT-6.1 Sol follows OpenAI's own deprecation terms [V L1, E1].
13. IPR cannot route between Claude models [V F7].
14. Structured outputs: allow ~90 s for the first call on a new schema (timeout >= 120 s). Set additionalProperties false. No citations. Not on Nova 2 Lite [V F4, N2].
15. Cache minimums range from 512 to 4,096 tokens. A shorter prefix is silently not cached. Sending ttl to a 5-minute-only model can 400. Converse has no explicit caching for GPT models [V F1].
16. The runtime Responses API rejects application inference profiles and background=true [V F5].
17. Mantle has no Guardrails and no CRIS. Pick the endpoint per feature [V F5].
18. gpt-oss IDs and paths differ: -1:0 with /openai/v1 on runtime, no suffix with /v1 on mantle [V O2].
19. Long-term API keys create IAM users. Prefer short-term keys, which work in one Region only [V F6].
20. Flex is not always cheaper. On Ergo it costs the same as Standard, and Claude 5.x has no Flex [V E1, A3].
21. Strands assumes a 200K context for unknown IDs such as application inference profile ARNs. Set model_info [V ST1].
22. Docs disagree on model IDs: Strands shows a date-suffixed Opus 5 ID, Bedrock shows anthropic.claude-opus-5 [V ST1, F1].
23. Cache reads do not count against TPM, so caching also raises throughput [V F3, F1].
24. Guardrails do not inspect reasoning content [V F10].
25. Asking Claude to write out its reasoning can trigger a billed reasoning_extraction refusal. Use adaptive thinking instead [V A2].

---

## 6. Likely questions with short answers
- Why Bedrock instead of OpenAI or Anthropic directly? One AWS bill and commit, IAM/SigV4 or short-term keys, CloudTrail, PrivateLink, Guardrails, CRIS capacity, and 100+ models behind Converse or OpenAI-compatible APIs. AWS is the data processor [V F5, F6, F8, C1, B1]. Choose Claude Platform on AWS for same-day Anthropic features with AWS billing [V C1].
- Which models for orchestrator vs workers? Lead: Opus 5.6 or Fable 5.2. Workers: Sonnet 5.6. Bulk steps: Haiku 5.5. Cheap or open coding: Ergo [V B2]. See 2.18.
- How do we cap spend per user? Bedrock Gateway budgets (gated preview). Otherwise rely on attribution (IAM principal, application inference profiles) plus alarms. AgentCore shows dollars per session (preview) [V B1, F5].
- Why are we throttled at low traffic? The max_tokens reservation and 10x burndown. Lower max_tokens, cache (reads are quota-free), use CRIS, or request a quota increase [V F3].
- Can data stay in the EU? Yes on eu. profiles (Haiku 5.5, Nova 2 Lite). Not with Opus 5.6 [V A3, A5, N2].
- Is prompt data retained? Generally, see the data-protection page [U]. Opus 5.6 and Fable 5.2 require aws_review (up to 30 days). Ergo has ZDR plus Zero Operator Access [V A3, E1].
- Does the OpenAI SDK work? Yes, with base_url https://bedrock-runtime.{region}.amazonaws.com/openai/v1 and a Bedrock API key. Claude uses the Anthropic SDK at /anthropic [V E1, O2, A4].
- Is Gemini on Bedrock? No, only Gemma [V A1]. Use the Strands Google provider [V ST1].
- Can we self-host? Ergo weights are on Hugging Face [V E1]. vLLM/SGLang [S]. SageMaker AI [U].
- Guaranteed throughput? Reserved tier (min 100K input / 10K output TPM, 1 or 3 months). Not offered on Claude 5.x [V F2, A3].
- Multi-agent vs chat cost? About 15x the tokens [V R1].

---

## 7. Visual and animation ideas (steps in order)
1. Converse tool-use round trip: request (messages + toolConfig toolSpec/inputSchema/strict) -> response stopReason tool_use with toolUse {toolUseId, name, input} -> app runs the tool -> next request adds the assistant turn + user toolResult -> stopReason end_turn. Toggle: 2 toolUse blocks in one turn (parallel).
2. CRIS routing: caller in us-east-1 -> us.anthropic.claude-opus-5-6 -> fan-out to us-east-1/us-east-2/us-west-2 -> serving Region lights up, CloudTrail shows inferenceRegion -> switch to global. (more Regions, price -10%) -> SCP Deny on "unspecified" blocks it.
3. Quota bucket: full TPM bucket -> reserve input + max_tokens -> output streams at 10 units per token -> unused reservation refunded. Compare max_tokens 32K vs 1.25K concurrency.
4. Multi-agent cost meter: sliders for lead/worker model, subagent count, tool calls, cache-hit %, global vs us., batch/Flex -> meter ticks per step -> total vs single-agent baseline (15x tokens).
5. Model picker: residency filter -> reasoning depth (Opus 5.6/Fable 5.2) -> tool-heavy worker (Sonnet 5.6) -> volume/latency (Haiku 5.5/Nova 2 Lite) -> open weights (Ergo/gpt-oss) -> lifecycle badges and EOL countdown.
6. Endpoint chooser: lanes for bedrock-runtime, bedrock-mantle and Claude Platform on AWS; feature chips (Guardrails, CRIS, server tools, background, same-day betas) drop into each.
7. Prompt-cache timeline: write at 1.25x -> cheap reads -> TTL bar resets per hit. Compare 5 min vs 1 h for an agent that pauses 10 minutes.
8. Thinking-block binding: Opus 5.6 -> Sonnet 5.6 handoff carrying thinking blocks -> 400 -> fix: strip them or pass a summary.
9. Lifecycle conveyor: Active -> Legacy (6 months or 45 days; 15-day inactivity trap) -> EOL, with real dates from section 4.

---

## 8. Hands-on: official samples and tutorials
- B2: Opus/Sonnet 5.6 launch post with an InvokeModel sample on global profiles. It mentions "Getting Started notebooks on GitHub", but the repo URL was not captured [V B2].
- The "Sample Code" section on every model card (API key, SDK, first Messages/Invoke/Converse/Responses/Chat Completions call) [V A3, E1, O2].
- D + model-card-amazon-ergo-1-0-coding-tools.html: Ergo with Claude Code, Codex CLI, OpenCode. Linked from E1, not opened [V E1].
- https://github.com/aws-samples/amazon-ai-samples (linked from E1, not opened) [V E1].
- https://github.com/aws/aws-bedrock-token-generator-python (also -js, -java) [V F6].
- F4: JSON examples for structured outputs and strict tools. F1: cachePoint and automatic caching examples [V F4, F1].
- ST1: Strands providers, aux_model, model_info. C1: Claude Platform on AWS setup, IAM, PrivateLink [V ST1, C1].
- Anthropic Cookbook research prompts (mentioned in R1; URL not captured) [V R1].

---

## 9. Open questions and unverified items
- All prices except Ergo rest on S1. The pricing page is dynamic. The Haiku 5.5 price ($0.10/$0.50) and the uneven cache-read ratios look suspect.
- Priority premium and Flex discount percentages [U].
- Status of Nova 2 Pro (preview ID only in S1), Nova Premier, Nova 2 Omni, Nova Act, Nova Forge [U].
- Launch and lifecycle dates for Sonnet 5.5, Opus 5.5, Opus 5, Sonnet 5 (cards not read) [U]. Legacy dates for MiniMax M2/M2.1, Gemma 3, Jamba, Nemotron Nano v2 [U].
- Haiku 5.5 sampling rules (the card is silent). Sonnet 5.5 thinking-off syntax rests only on [M].
- Converse toolUse/toolResult shapes and parallel tool calls (tool-use.html not fetched) [U].
- Latency-optimized inference models, distillation, RFT, Custom Model Import, Marketplace models [U].
- The Bedrock data-protection statement was not re-read today [U]. Launch date of structured outputs [U].
- Outside Bedrock primary docs (Anthropic API, OpenAI, Gemini/Vertex, xAI, OpenRouter, Ollama, vLLM, SGLang, SageMaker AI, HyperPod) [U].
- Claude Platform on AWS GA date rests only on search metadata [S S2].
- Smart routing and Bedrock Gateway: full model lists, pricing, Regions [U]. Cards for xAI Grok and Z.AI GLM not read [U].
