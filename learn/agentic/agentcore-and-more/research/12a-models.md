# 12a - Deep dive A: Model atlas (closed and open weight)

Checked 2026-12-22. Read-only research, no AWS API or CLI calls.
Tags: [V] primary source read on 2026-12-22 (URL given). [V 05] already verified in research/05-models-and-providers.md on 2026-12-21 and reused as written. [S] secondary only. [U] not verified (what was tried is stated).
D = https://docs.aws.amazon.com/bedrock/latest/userguide/

## Sources read today
- L2 D + model-lifecycle-legacy.html (full page)
- A1 D + model-cards.html (Models at a glance, full page)
- K3 D + model-card-moonshot-ai-kimi-k3.html | K31 D + model-card-moonshot-ai-kimi-k3-1-highspeed.html | K25 D + model-card-moonshot-ai-kimi-k2-5.html
- DS32 D + model-card-deepseek-deepseek-v3-2.html | QCN D + model-card-qwen-qwen3-coder-next.html
- G4 D + model-card-google-gemma-4-31b.html | LM4 D + model-card-meta-llama-4-maverick-17b-instruct.html | ML3 D + model-card-mistral-ai-mistral-large-3.html
- NS25 D + model-card-amazon-nova-2-5-sonic.html
- G56 D + model-card-openai-gpt-56-sol.html | G63 D + model-card-openai-gpt-6-3-astra.html | OSS D + model-card-openai-gpt-oss-120b.html
- H55 D + model-card-anthropic-claude-haiku-5-5.html (features, pricing note, programmatic access, tiers, batch)
- CMI D + model-customization-import-model.html
- AC1 https://platform.claude.com/docs/en/about-claude/models/overview
- GG1 https://aistudio.google.com/docs/models (ai.google.dev/gemini-api/docs/models redirects here)
- OA1 https://developers.openai.com/api/docs/models (platform.openai.com/docs/models redirects here)
- SM1 https://docs.aws.amazon.com/sagemaker/latest/dg/jumpstart-foundation-models.html
- VL1 https://docs.vllm.ai/en/latest/models/supported_models.html

## 1. New facts verified today

### Catalog index (A1)
1. [V A1] The index still lists 19 providers. Amazon: Ergo-1.0; Nova Multimodal Embeddings, Nova 2 Lite, Nova 2.5 Sonic, Nova 2 Sonic, Nova Canvas, Nova Lite, Nova Micro, Nova Pro, Nova Reel; Titan embeddings. No Nova 2 Pro, Nova Premier or Nova 2 Omni card.
2. [V A1] Google on Bedrock = Gemma 4 (31B, 26B-A4B, E2B) and Gemma 3 (12B IT, 27B PT, 4B IT). No Gemini.
3. [V A1] Moonshot: Kimi K3.1 Pro - Highspeed, Kimi K3, Kimi K2.5, Kimi K2 Thinking. Z.AI: GLM 4.7, 4.7 Flash, 5, 5.3, 5.4. xAI: Grok 4.7, 4.6, 4.3. NVIDIA: Nemotron 3 Super 120B, Nemotron Nano 3 30B, Nano 12B v2 VL, Nano 9B v2.
4. [V A1] OpenAI: GPT-6.3 Astra, 6.2 Astra, 6.2 Sol, 6 Astra, 6.1 Sol, 6.1 Terra, 6 Sol, 6 Luna, Daybreak Red (GPT-6.2 Cyber, GPT-6 Cyber, GPT-5.6 Cyber), Daybreak Blue (GPT-6 Sol, GPT-6 Luna, GPT-5.6 Sol); GPT-5.6 Sol/Terra/Luna, GPT-5.5, GPT-5.4; GPT OSS Safeguard 120B/20B, gpt-oss-120b/20b.

### Lifecycle (L2: models launched before 2026-09-07)
5. [V L2] Legacy 2026-09-30, EOL 2027-03-30 (main Regions): Llama 4 Maverick 17B (meta.llama4-maverick-17b-instruct-v1:0; us-east-1, us-east-2, us-west-1, us-west-2), Llama 4 Scout, Llama 3.3 70B (meta.llama3-3-70b-instruct-v1:0), DeepSeek-R1 (deepseek.r1-v1:0), DeepSeek-V3.1 (deepseek.v3-v1:0 runtime, deepseek.v3.1 mantle), Qwen3 Coder 480B A35B (qwen.qwen3-coder-480b-a35b-v1:0 runtime, qwen.qwen3-coder-480b-a35b-instruct mantle), Qwen3-Coder-30B-A3B (qwen.qwen3-coder-30b-a3b-v1:0 / ...-instruct), Kimi K2 Thinking (moonshot.kimi-k2-thinking runtime, moonshotai.kimi-k2-thinking mantle), Devstral 2 123B (mistral.devstral-2-123b), MiniMax M2 (minimax.minimax-m2).
6. [V L2] Also Legacy 2026-09-30, EOL 2027-03-30 (new today): Gemma 3 12B IT / 27B / 4B IT, Mistral 7B Instruct, Voxtral Mini 3B 2507, Voxtral Small 24B 2507, GLM 4.7 (zai.glm-4.7), GLM 4.7 Flash (zai.glm-4.7-flash). MiniMax M2.1 is listed Legacy (minimax.minimax-m2.1).
7. [V L2] GovCloud rows differ: some models us-gov-west-1 Legacy 2026-11-09, EOL 2027-05-09. State can differ by Region.
8. [V L2] "Public extended access": for EOL dates after 2026-02-01, after at least 3 months of Legacy, active users keep access but "pricing may increase as set by the model provider". Most of the 2026-09-30 Legacy models show "To be announced" for its start. Claude Opus 4.5 public extended access starts 2027-02-23.
9. [V L2] During Legacy: no new fine-tuning jobs, no new Provisioned Throughput, new customers blocked, existing customers may lose access after 15 days of inactivity. "Complete migration before the model's EOL date."
10. [V L2] Jamba 1.5 Large / Mini: Legacy 2026-05-26, EOL 2026-11-26 (now past EOL though still on the index).

### Moonshot Kimi on Bedrock
11. [V K3] Kimi K3: launched 2026-09-18, open-weight, native vision, 1M context. Lifecycle policy: new (45-day). Legacy 2026-12-16, EOL 2027-01-30. bedrock-runtime only (not mantle). APIs: Responses, Chat Completions, Converse, Invoke; AWS recommends Chat Completions. Licence on Hugging Face; Bedrock access counts as access through "Certified Inference Partners".
12. [V K31] Kimi K3.1 Pro - Highspeed: launched 2026-11-04, Active, 1M context, text + image in, runtime only, Responses/Chat Completions/Converse/Invoke, "at least 45 day EOL notice". Same Certified Inference Partners note.
13. [V K25] Kimi K2.5: launched 2026-01-27, Legacy 2026-10-25, EOL 2027-04-25, 256K context, 16K output, text + image, runtime and mantle, no Responses.

### DeepSeek, Qwen, Mistral, Meta, Google on Bedrock
14. [V DS32] DeepSeek V3.2: launched 2025-12-01, Active, MoE, 164K context, 8K max output, cutoff Mar 2025, text only, Chat Completions/Invoke/Converse (no Responses), runtime and mantle; mantle: client tools yes, server-side tools no. Licence on Hugging Face (deepseek-ai/DeepSeek-V3.2).
15. [V QCN] Qwen3 Coder Next: launched 2026-02-04, Active, 256K context, 16K output, text only, runtime and mantle, no Responses, client tools yes, server-side tools no.
16. [V ML3] Mistral Large 3: 675B parameters, launched 2025-12-02, Active, 256K context, 32K output, text + image in, runtime and mantle, Chat Completions/Invoke/Converse (no Responses). EULA link is the AWS third-party model terms.
17. [V LM4] Llama 4 Maverick 17B: 17B active, 128-expert MoE, launched 2025-04-05, Legacy 2026-09-30, EOL 2027-03-30, 1M context, 8K output, cutoff Aug 2024, text + image in, runtime only, Converse and Invoke only. Licence: https://www.llama.com/llama4/license/ (Llama 4 licence). No newer Llama on Bedrock in A1.
18. [V G4] Gemma 4 31B: 30.7B dense, launched 2026-03-31, Active, 256K context, reasoning and native function calling, input text + image + video. Licence link: ai.google.dev/gemma/apache_2 (Apache 2.0). bedrock-mantle ONLY, served under /openai/v1 (not /v1): base URL https://bedrock-mantle.{region}.api.aws/openai/v1; /v1/chat/completions is rejected. Responses and Chat Completions only.

### Amazon
19. [V NS25] Nova 2.5 Sonic: launched 2026-10-05, Active, new lifecycle policy, 256K context, 64K output, speech + text in and out, bedrock-runtime only, API InvokeModelWithBidirectionalStream only (no Converse, no Invoke), tool use supported. "Well suited for agentic voice applications."

### OpenAI on Bedrock
20. [V G56] GPT-5.6 Sol: launched 2026-07-13, Active, EOL no sooner than 2027-07-13, context 1,050,000, max output 128,000, text + image in. Runtime APIs: Responses, Chat Completions, Converse (no Invoke, no Messages). Mantle: Responses, Chat Completions.
21. [V G56] GPT-5.6 Sol IDs: openai.gpt-5.6-sol; runtime requires a CRIS ID (us.openai.gpt-5.6-sol or global.openai.gpt-5.6-sol), no In-Region on runtime; mantle is In-Region only (us-east-1, us-east-2 listed) at https://bedrock-mantle.{region}.api.aws/openai/v1. IAM also needs bedrock:InvokeModel on the account's default project ARN (arn:aws:bedrock:{region}:{account-id}:project/default).
22. [V G56] GPT-5.6 Sol price (USD per 1M tokens, Standard tier, as of 2026-12-22), short context (<= 272K input): Global CRIS $4.00 in / $5.00 30-min cache write / $0.40 cache read / $20.00 out; In-Region and Geo $4.40 / $5.50 / $0.44 / $22.00. Long context (> 272K input): Global $8.00 / $10.00 / $0.80 / $30.00. In-Region prices "include a 10% fee over OpenAI rates".
23. [V G56] GPT-5.6 Sol: Standard tier only (no Priority, Flex or Reserved). Runtime TPM with 10x output burndown. Converse rejects document blocks and images inside toolResult (ValidationException); send documents through Responses input_file.
24. [V G63] GPT-6.3 Astra: launched 2026-12-11, Active, new lifecycle policy, EOL no sooner than 2027-12-11, 1,050,000 context, 130,000 output, text + image in (audio and video "coming soon"). Runtime: Responses, Chat Completions, Converse, Invoke. Mantle: Responses, Chat Completions.
25. [V OA1] OpenAI's own guidance: GPT-6.3 Astra is the flagship for complex reasoning and coding; GPT-6.2 Sol balances intelligence and cost; GPT-6 Luna for cost-sensitive, high-volume work. All latest OpenAI models are on the Responses API.
26. [V OSS] gpt-oss-120b: "open-source", 120B parameters, launched 2025-08-05, Active, 128K context, 16K output, reasoning on by default (low/medium/high), text only. Runtime: Chat Completions, Converse, Invoke with openai.gpt-oss-120b-1:0 (no Responses). Responses only on mantle with openai.gpt-oss-120b. Licence on Hugging Face (openai/gpt-oss-120b).

### Anthropic
27. [V AC1] Claude API prices (Anthropic first party, as of 2026-12-22, per 1M tokens): Fable 5.2 $8 / $40; Opus 5.6 $4 / $20; Sonnet 5.6 $2 / $10; Haiku 5.5 from $0.10 / from $0.50. Batch 50% off. Cache reads 10% of input, except 2.5% (Fable 5.2, 5.1) and 5% (Opus 5.6, 5.5, Sonnet 5.6, 5.5). This settles the S1 "inconsistent cache read" question in research/05.
28. [V AC1] Default effort: Fable 5.2 high; Opus 5.6, Sonnet 5.6, Haiku 5.5 medium. Thinking "Adaptive (always on)" on Fable 5.2, Opus 5.6, Sonnet 5.6; "Adaptive" on Haiku 5.5. Extended thinking (type enabled + budget_tokens) is deprecated on Opus/Sonnet 4.6 and not accepted on later models.
29. [V AC1] Anthropic's description: Fable 5.2 for demanding reasoning and long-horizon agentic work; Opus 5.6 for long-running agentic coding and knowledge work ("start with Opus 5.6 for most workloads"); Sonnet 5.6 best combination of speed and intelligence; Haiku 5.5 for high-volume, latency-sensitive classification, extraction, routing. Latency: Moderate, Moderate, Fast, Fastest.
30. [V AC1] Claude IDs per platform: Claude API claude-opus-5-6 etc. Bedrock: global.anthropic.claude-opus-5-6 / -sonnet-5-6 / -fable-5-2 and anthropic.claude-haiku-5-5. Same dateless IDs on Claude Models on Google Cloud (Google managed and Anthropic managed), Microsoft Foundry and Claude Platform on AWS.
31. [V AC1] Retirement dates on the Claude API: Opus/Sonnet 5.6 not sooner than 2027-12-21, Fable 5.2 2027-11-09, Haiku 5.5 2027-10-07. "Partner-operated platforms set their own dates": Bedrock and Google-managed Google Cloud set their own lifecycle; Foundry and Claude Platform on AWS follow Anthropic's.
32. [V AC1] Claude Sonnet 4.5 is "retired, except on Amazon Bedrock (bedrock-runtime)"; Opus 4.1 retired except on Google-managed Google Cloud and Bedrock. Opus 4.5: 200K / 64K; Haiku 4.5: 200K / 64K, $1 / $5.
33. [V AC1] Message Batches API on several 5.x models supports up to 300K output with beta header output-300k-2026-03-24. 1M tokens is about 555K words on the tokenizer introduced with Opus 4.7.
34. [V AC1] ZDR organisations must check data retention requirements before choosing Opus 5.6 or Fable 5.2 on the Claude API too.
35. [V H55] Haiku 5.5 on Bedrock: In-Region with the bare ID only in eu-west-2 (London); elsewhere use geo/global IDs. Tiered long-context pricing above 100,000 prompt tokens. No batch inference. Standard tier only. Supports computer_20251124 (beta computer-use-2025-11-24), structured outputs, Guardrails (runtime only), server-side tool search (regex, BM25). Mantle path /anthropic/v1/messages; mantle has no Guardrails or Knowledge Bases. The profiles are "inference profiles with limited model selection".
36. [V H55] Claude on Bedrock is billed through AWS Marketplace and shown under the provider in Cost Explorer; Bedrock card points to the Bedrock pricing page (no price table on the card).

42. [V AC1] AC1's footnote: the "Amazon Bedrock ID" column shows the bedrock-mantle ID, "a model that Bedrock serves only on its bedrock-runtime endpoint shows its inference profile ID instead". Opus 5.6, Sonnet 5.6 and Fable 5.2 show global. profile IDs, so they are runtime only on Bedrock; Haiku 5.5 shows the bare ID (mantle). Consistent with research/05 (5.6 runtime APIs: Messages, Converse, Invoke).

### Google
37. [V GG1] Gemini API (Google AI Studio docs): Gemini 4 family = Gemini Carbon (gemini-4-carbon, strongest reasoning), Gemini Neon (gemini-4-neon, fast frontier), Gemini Helium (gemini-helium, high volume, "parallel subagents"), all 1M context, 64K / 1M max output, text, image, audio, video, documents in. Gemini Live 1 (gemini-live-1, real-time audio/video, 128K context). gemini-4-argon deprecated: from 2026-12-15 existing projects auto-route to gemini-4-carbon at Carbon rates.
38. [V 05 + research/08] Vertex AI is now the Gemini Enterprise Agent Platform (2026-04-22). Gemini is not on Bedrock.

### Hosting outside the Bedrock catalog
39. [V CMI] Custom Model Import: Regions eu-central-1, us-east-1, us-east-2, us-west-2. Architectures: Mistral, Mixtral, Flan, Llama 2/3/3.1/3.2/3.3 and Mllama, GPTBigCode, Qwen2/2.5/2-VL/2.5-VL/Qwen3 (Qwen3ForCausalLM, Qwen3MoeForCausalLM; no Converse for Qwen3), GPT-OSS 20B/120B (us-east-1 only). Weights < 200 GB text / 100 GB multimodal; max context < 128K; transformers 4.51.3; Hugging Face safetensors format from S3; InvokeModel on demand; no batch, no CloudFormation, no embedding models. Llama 4 and DeepSeek architectures are not on the list.
40. [V SM1] SageMaker JumpStart hosts publicly available and proprietary foundation models to deploy, customize and fine-tune with the SageMaker Python SDK.
41. [V VL1] vLLM serves generative and pooling models natively or through the Transformers modeling backend, with data, tensor, expert and pipeline parallelism.

## 2. Reused from research/05 [V 05] (not re-fetched)
Claude 5.x Bedrock rules (sampling temperature 1.0 / top_p 0.99 only, tool_choice auto or none, thinking binding, aws_review for Opus 5.6 and Fable 5.2, profiles, 10x burndown, no IPR), Ergo-1.0 card (1.1T / 55B MoE, 1M / 131,072, $1.00 / $3.00 global, ZDR + Zero Operator Access, weights on Hugging Face as Amazon-FMR/Ergo, 45-day policy, effort fixed), Nova 2 Lite card (1M / 64K, reasoning off by default, no structured outputs, no mantle), endpoints (runtime vs mantle), lifecycle policy for models launched on or after 2026-09-07, cache table, CRIS global 10% cheaper.

## 3. Unverified or left out
- [U] Nova 2 Pro, Nova Premier, Nova 2 Omni, Nova Act status: not on A1 today; not claimed on the page beyond "not in the Bedrock catalog index".
- [U] Nova 2 Lite and most open-weight prices on Bedrock: the cards read today (except GPT-5.6 Sol) do not carry a price table and the pricing page is dynamic. Prices shown on the page: GPT-5.6 Sol (Bedrock card), Ergo (Bedrock card, research/05), Claude (Anthropic API page).
- [U] Licence names for DeepSeek, Qwen, Kimi, MiniMax, GLM and gpt-oss: the cards link a LICENSE file on Hugging Face, not read. The page says "licence file on Hugging Face" without naming it. Gemma 4 (Apache 2.0 link) and Llama 4 (Llama 4 licence page) are named from the card links.
- [U] Provider-direct APIs for DeepSeek, Qwen (Alibaba Cloud Model Studio), Moonshot, Mistral (La Plateforme), Meta Llama API, and OpenRouter model lists: not fetched. The page says only that the provider's own API and OpenRouter are options, without endpoints or prices.
- [U] Whether Gemini models run on Microsoft Foundry or OpenRouter: not checked; not claimed.
- [U] Recommended successor per Legacy model: the lifecycle page gives no replacement column. Successor suggestions on the page are labelled as "newest Active model of the same family on the catalog", which is a reading of A1, not an AWS recommendation.
- [U] Haiku 5.5 Claude API "from $0.10" tiering detail; Bedrock Claude prices.

Verified-today fact count: 42 (items 1-42 above; item 42 sits under Anthropic).
