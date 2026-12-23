/* Deep dive D glossary and acronym additions (loaded on every page) */
Object.assign(GLOSS, {
  modelgw:{t:'Model gateway', d:'One endpoint between apps and model providers that handles sign-in, provider keys, budgets, routing, fallback, caching, guardrails and logging. Examples: AgentCore Gateway inference targets, Amazon Bedrock Gateway (gated preview), LiteLLM, Portkey, Kong AI Gateway.', s:'d12s1'},
  bedrockgw:{t:'Amazon Bedrock Gateway', d:'Gated preview from re:Invent 2026, separate from AgentCore Gateway: Okta, Entra ID or IAM sign-in, per-user and per-group model allow-lists and dollar budgets that stop requests before the model, CloudTrail audit, one gateway across accounts.', s:'d12s2'},
  smartroute:{t:'Smart routing in Amazon Bedrock', d:'Gated preview: picks a model per request by task complexity and your cost and quality goals. AWS reports 40-50% lower cost at comparable quality; shadow mode; Anthropic and OpenAI models. Not the third-party "Bedrock Smart Router" repo.', s:'d12s2'},
  litellm:{t:'LiteLLM', d:'Open-source proxy and SDK with one API for 100+ providers, virtual keys, budgets per key, user or team (HTTP 429 when exceeded) and fallbacks. Self-hosted; JWT auth and admin SSO need the Enterprise license.', s:'d12s3'},
  openrouter:{t:'OpenRouter', d:'Hosted model gateway: one key for hundreds of models, provider routing with data-collection and zero-retention filters. No inference markup, but fees on credit purchases (5.5% by card, Dec 2026). Traffic leaves AWS.', s:'d12s3'},
  dataproc:{t:'Data processor', d:'A company that handles your prompts and responses on your behalf. On Bedrock that is AWS; with the Anthropic API or Claude Platform on AWS it is Anthropic; a hosted gateway adds itself as another processor.', s:'d12s3'},
  agentrouter:{t:'Agent Router', d:'The new name (2026) of Envoy AI Gateway, now an Agentic AI Foundation project: an Envoy-based open-source router with one OpenAI-compatible API to many providers, fallback, token limits and an MCP tool catalog. Tetrate sells hosted and enterprise builds.', s:'d12s4'},
  cag:{t:'Claude Apps Gateway', d:'Anthropic\'s self-hosted gateway for Claude clients (claude gateway --config gateway.yaml): OIDC sign-in, an ordered upstream list with failover across Regions, accounts and providers, per-developer spend caps (HTTP 429). Needs Postgres; no routing or caching.', s:'d12s4'},
  cachehit:{t:'Cache hit rate', d:'Share of input tokens read from the prompt cache: cache read / (cache read + cache write + uncached input). On Bedrock, from the usage fields or the CacheReadInputTokenCount and CacheWriteInputTokenCount metrics.', s:'d12s5'},
  aicostbudget:{t:'AI cost budget', d:'AWS Budgets type for Amazon Bedrock, Kiro and AWS Quick that updates within minutes. An account-level Bedrock budget can block new inference through a managed SCP at 100%; budgets for users, groups or IAM principals (preview) only alert.', s:'d12s7'},
  invlog:{t:'Model invocation logging', d:'Bedrock setting, off by default, that sends full requests, responses and metadata to CloudWatch Logs and/or S3 in the same account and Region (bodies over 100 KB go to S3). Covers bedrock-runtime calls only, not bedrock-mantle.', s:'d12s8'}
});
ABBR_EXTRA.push({
  'BYOK':'Bring your own key - you give a gateway your own provider API key, so the provider bills you directly.',
  'CAG':'Claude Apps Gateway - Anthropic\'s self-hosted gateway for Claude clients with failover and per-developer spend caps.',
  'CRD':'Custom resource definition - a Kubernetes API extension, such as the routing resources of Agent Router.',
  'KV':'Key-value - in model serving, the cached attention state that prompt caching reuses.',
  'OTPS':'Output tokens per second - generation speed, used to tell slow service from long answers.',
  'SCIM':'System for Cross-domain Identity Management - a standard for provisioning users and groups from an IdP.',
  'TPD':'Tokens per day - a Bedrock account-level quota alongside tokens per minute.',
  'TTFT':'Time to first token - latency until the first streamed token arrives (Bedrock metric TimeToFirstToken).'
});
