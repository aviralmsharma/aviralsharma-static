/* Deep dive A (day9) glossary and acronym additions (loaded on every page) */
Object.assign(GLOSS, {
  openweight:{t:'Open-weight model', d:'A model whose trained weights are published (usually on Hugging Face) under a licence, so you can download, host and fine-tune it yourself. Examples on Bedrock: Ergo-1.0, gpt-oss, Gemma 4, Llama, DeepSeek, Qwen, Kimi, Mistral. Closed-weight models (Claude, GPT-6.x, Gemini, Nova 2) are reachable only through an API.', s:'d9s1'},
  modelcard:{t:'Model card (Bedrock)', d:'The Bedrock documentation page for one model: launch date, lifecycle state and EOL, context window, max output, modalities, endpoints and APIs, features (tools, caching, structured outputs, Guardrails), IDs and inference profiles, service tiers, Regions, licence and, on newer cards, prices.', s:'d9s1'},
  ergo:{t:'Amazon Ergo-1.0', d:'Amazon\'s open-weight mixture-of-experts model (1.1T total, 55B active parameters), GA on Bedrock 2026-12-01: 1M context, 131,072 output, text only, tools and structured outputs, zero data retention, $1.00 input and $3.00 output per 1M tokens on global CRIS. Weights on Hugging Face; at least 45 days of EOL notice.', s:'d9s5'},
  gptoss:{t:'gpt-oss', d:'OpenAI\'s open-weight reasoning models (gpt-oss-120b and gpt-oss-20b). On Bedrock: openai.gpt-oss-120b-1:0 on bedrock-runtime (Chat Completions, Converse, Invoke) and openai.gpt-oss-120b on bedrock-mantle (adds the Responses API). 128K context, 16K output for 120b.', s:'d9s3'},
  gemma4:{t:'Gemma 4', d:'Google\'s open-weight models (31B dense, 26B-A4B MoE, E2B) under Apache 2.0. On Bedrock only through bedrock-mantle at the /openai/v1 path, with Responses and Chat Completions. Gemini, Google\'s closed model, is not on Bedrock.', s:'d9s4'},
  custimport:{t:'Custom Model Import', d:'A Bedrock feature that imports your fine-tuned open-weight model (Hugging Face safetensors in S3) and serves it on demand through InvokeModel. Supported architectures include Llama 2 to 3.3, Mistral, Mixtral, Qwen2 to Qwen3 and GPT-OSS; weights under 200 GB, context under 128K; no batch.', s:'d9s6'},
  pubext:{t:'Public extended access', d:'The later part of a Legacy period on Bedrock (models with EOL dates after 2026-02-01, after at least 3 months of Legacy): active users keep access until EOL, but pricing may increase as set by the model provider.', s:'d9s9'}
});
ABBR_EXTRA.push({
  'EULA':'End user licence agreement - the licence terms linked from each model card.',
  'LoRA':'Low-rank adaptation - a fine-tuning method that trains small adapter matrices instead of all weights.'
});
