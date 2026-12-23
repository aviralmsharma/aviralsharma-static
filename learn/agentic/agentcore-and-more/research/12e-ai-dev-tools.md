# 12e - AI-assisted development tools: verified facts (Deep dive E)

Research date: 2026-12-22. All features change monthly: on the page, tag with `chip chg` / `chip prev` and "as of Dec 2026".
Tags: [V] = read on the official page today (URL given). [S] = secondary or earlier-session note (research/12d seed, research/10b). [U] = not verified; left off the page or labelled.

Short URL keys (all fetched 2026-12-22):

- K-LLMS = https://kiro.dev/llms.txt (docs index)
- K-HOME = https://kiro.dev/
- K-SPECS = https://kiro.dev/docs/specs.md
- K-STEER = https://kiro.dev/docs/steering.md
- K-HOOKT = https://kiro.dev/docs/hooks/types.md
- K-PMODE = https://kiro.dev/docs/ide/chat/autopilot.md (page title "Permission modes")
- K-MODELS = https://kiro.dev/docs/models.md
- K-AVAIL = https://kiro.dev/docs/models/available-models.md
- K-PRICE = https://kiro.dev/pricing.md
- K-DATA = https://kiro.dev/docs/privacy-and-security/data-protection.md
- K-HEAD = https://kiro.dev/docs/cli/headless.md
- K-AGCFG = https://kiro.dev/docs/custom-agents/configuration-reference.md
- K-MCP = https://kiro.dev/docs/mcp/configuration.md
- K-POW = https://kiro.dev/docs/powers.md
- K-WEB = https://kiro.dev/docs/web.md
- K-CREW = https://kiro.dev/docs/crew.md
- CC-BP = https://code.claude.com/docs/en/best-practices.md
- CC-WF = https://code.claude.com/docs/en/common-workflows.md
- CC (others) = research/10b keys (MEM, SET, PERM, PMODE, HOOKS, SUB, SKILLS, MCP, HEADLESS, CLI, GHA, BEDROCK)
- CU-HOME = https://cursor.com/
- CU-DOCS = https://cursor.com/docs (308 redirect to https://docs.grok.com/build)
- CU-RULES = https://docs.grok.com/build/agents-window/rules.md
- CU-MCP = https://docs.grok.com/build/agents-window/mcp.md
- CU-RUN = https://docs.grok.com/build/agents-window/agent/security/run-modes.md
- CU-CLOUD = https://docs.grok.com/build/agents-window/guides/cloud-agents.md
- CU-BR = https://docs.grok.com/build/agents-window/customizing/aws-bedrock.md
- CU-BYOK = https://docs.grok.com/build/agents-window/help/models-and-usage/api-keys.md
- CU-ENT = https://docs.grok.com/build/agents-window/enterprise.md
- CU-PRIV = https://docs.grok.com/build/agents-window/enterprise/privacy-and-data-governance.md
- CX-SEC = https://learn.chatgpt.com/docs/agent-approvals-security (developers.openai.com/codex/* now 308-redirects to learn.chatgpt.com/docs/*)
- CX-AGM = https://learn.chatgpt.com/docs/agent-configuration/agents-md
- GH-CLOUD = https://docs.github.com/en/copilot/concepts/agents/coding-agent/about-coding-agent
- GH-INSTR = https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions
- GH-MODELS = https://docs.github.com/en/copilot/reference/ai-models/supported-models

## 0. Doc-site moves worth knowing (as of Dec 2026)

- cursor.com/docs and docs.cursor.com redirect (308) to docs.grok.com/build. The docs there call the product "Grok Build" (desktop "Agents Window" plus a Terminal UI run as `grok`). The cursor.com home page still says "Cursor", links cursor.com/downloads, and its install script is served from x.ai. [V CU-HOME, CU-DOCS]
  - I did not find an official statement of the corporate relationship; the page says only "Cursor" on cursor.com and "Grok Build" on the docs. Do not claim an acquisition. [U]
- developers.openai.com/codex redirects (308) to learn.chatgpt.com/docs ("ChatGPT Learn"). [V]
- Anthropic's old blog "Claude Code: Best practices for agentic coding" (anthropic.com/engineering/claude-code-best-practices) now 308-redirects to code.claude.com/docs/en/best-practices. The current page no longer frames work as "explore, plan, code, commit"; it frames it as: tell Claude what it cannot see, give it a check to run, enforce rules that cannot have exceptions, change a default. [V CC-BP]

## 1. Landscape

- Kiro surfaces: IDE, CLI, Web (app.kiro.dev), Mobile (Android, iOS), Kiro Crew, and any editor that speaks the Agent Client Protocol; "one unified agent harness: the same agent, sessions, and configuration across every surface". [V K-LLMS]
- Claude Code surfaces: terminal, VS Code, desktop app, cloud scheduled tasks (routines), GitHub Actions. [V CC-BP, CC-WF; GHA in 10b]
- Cursor/Grok Build surfaces: desktop Agents Window (editor), Terminal UI (`grok`), Cloud Agents (web, Slack, iOS/Android), GitHub PR review. [V CU-HOME, CU-DOCS, CU-CLOUD]
- Codex surfaces: ChatGPT desktop app, Codex CLI, IDE extension, Codex Cloud, Codex code review in GitHub. [V CX-SEC, CX-AGM]
- GitHub Copilot surfaces: IDEs (VS Code, JetBrains), Copilot CLI, Copilot app, GitHub.com and GitHub Mobile ("Copilot in the cloud"), code review, Agent Merge, automations, GitHub Agentic Workflows. [V GH-CLOUD]
- Autocomplete vs agentic: Cursor/Grok Build keeps Tab completion on its own built-in models even with your own API keys ("Custom API keys only work with chat models. Tab completion continues using Grok Build's built-in models"). Rules do not affect Tab. [V CU-BYOK, CU-RULES]. Kiro telemetry lists "Tab completion" as a feature. [V K-DATA]

## 2. Kiro IDE: specs, steering, hooks, modes, models, pricing

Specs [V K-SPECS] (page updated 2026-12-15):
- Three files in `.kiro/specs/<name>/`: `requirements.md` (or `bugfix.md` for Bugfix Specs), `design.md`, `tasks.md`.
- Three-phase workflow: Requirements (user stories and acceptance criteria) or Bug Analysis (current / expected / unchanged behaviour) -> Design (architecture, sequence diagrams, error handling, testing strategy) -> Tasks (discrete, trackable, real-time status).
- Feature Specs have two variants: Requirements-First and Design-First. Quick Spec generates all three files in one pass without approval gates. Also: Plan mode, Analyze Requirements (IDE, CLI), Correctness with property-based tests (IDE only). [V K-SPECS, K-LLMS]
- Task execution: a parent task completes when its required sub-tasks complete; optional sub-tasks are marked `*`. "Run all tasks" builds a dependency graph and runs independent tasks concurrently in waves (waves sequential, tasks inside a wave concurrent).
- CLI: `/spec new <name>`, `/spec run <name>`; Ctrl+X at each phase checkpoint to stage line comments. Web: agent implements tasks and opens a PR/MR; warning "The agent follows instructions in the repository code" so select trusted repos only.
- Availability: Feature/Bugfix/Quick Spec and parallel tasks on IDE, CLI, Web, Mobile.

Steering [V K-STEER] (updated 2026-12-21):
- Workspace `.kiro/steering/`; global `~/.kiro/steering/`; workspace wins on conflict. Team steering: push files to `~/.kiro/steering` with MDM/Group Policy.
- Foundation files `product.md`, `tech.md`, `structure.md`, included in every interaction by default; the IDE can generate them.
- Inclusion modes via YAML front matter (must be first content): `inclusion: always` (default), `fileMatch` + `fileMatchPattern` (string or array), `manual` (`#name` in chat, also a slash command), `auto` (needs `name` and `description`; works like skills).
- Size warnings: one always-included file over 40,000 characters, or all over 100,000.
- AGENTS.md supported: always included (no inclusion modes), root, global folder, and subdirectories.
- File references `#[[file:path]]` (IDE and CLI V3 also line ranges and `#[[folder:...]]`).
- Custom agents do NOT auto-include steering: add `"resources": ["file://.kiro/steering/**/*.md"]`.
- "Never include API keys, passwords, or sensitive data. Steering files are part of your codebase." "Treat steering changes like code changes - require reviews."
- Web: PR feedback from the task creator becomes learnings for future work.

Hooks [V K-HOOKT] (updated 2026-12-22):
- Standalone hook files `.kiro/hooks/*.json`.
- Triggers: Prompt Submit, Agent Stop, Subagent Stop (CLI V3), Session Start, Session End (CLI V3), Pre/Post Compaction, Pre Tool Use, Permission Request, Post Tool Use, File Create, File Save, File Delete (agent changes only, not manual edits), Pre Task Execution, Post Task Execution (spec tasks), Manual (CLI V3 listed; Web can create).
- Pre Tool Use: exit 0 allow, exit 2 block and return stderr to the model; JSON `permissionDecision` allow/ask/deny and `updatedInput` (CLI 3.4.0+). `allow` cannot override a policy deny.
- Agent Stop: `decision: "block"` or exit 1 starts another turn (keeps the agent working).
- Matchers: categories `read`, `write`, `shell`, `web`, `spec`; source selectors `@mcp`, `@powers`, `@builtin`, `@server`, `@server/tool`.
- Hook actions: agent prompt or shell command (page "Hook actions" in K-LLMS) [S: action names seen in index only].

Permission modes [V K-PMODE] (updated 2026-11-10):
- Supervised (pauses after each turn with file edits; hunk-level accept/reject), Accept file changes (was called Autopilot before IDE 1.4.154; edits without asking, asks before commands unless a rule allows), Approve for me (rules first, then a model approves/blocks/asks for the rest; tool cards marked "Approved for you").
- Setting key `kiroAgent.agentAutonomy`. Capability-based permissions in `permissions.yaml` sit under the mode. Changes can be reverted; checkpoints revert files and context.

Models [V K-AVAIL, K-MODELS] (updated 2026-12-18):
- Claude (Fable 5.2/5.1, Opus 5.5/5/4.8/4.7/4.6/4.5, Sonnet 5.5/5/4.6/4.5, Haiku 5.5/4.5), OpenAI GPT-5.6 Sol/Terra/Luna, GPT 6 Luna (Enterprise only), GPT 6.2 Astra, xAI Grok 4.7, open weight: Amazon Ergo (Experimental), Kimi K3, MiniMax M2.5/M2.1, GLM-5, DeepSeek 3.2, Qwen3 Coder Next; Auto (recommended) routes per task. Claude Sonnet 4.0 EOL 2026-10-14.
- Credit multipliers per model (e.g. GPT-5.6 Sol 4.4x, Luna 0.6x up to 272K tokens, double above).
- Profiles US (us-east-1, us-west-2, us-east-2) and EU (six Regions); some models use Global routing.
- Model fallback: Kiro can move a turn to a fallback model; set in Web settings or `/model fallback`.
- CLI default model: `kiro-cli settings chat.defaultModel <id>` or `/model set-current-as-default` (stored in `~/.kiro/settings/cli.json`).

Data protection [V K-DATA] (updated 2026-11-23):
- "Kiro is powered by Amazon Bedrock and uses cross-region inference."
- Free and individual subscribers: content may be used for service improvement unless opted out; Free tier inputs may be stored up to 60 days for abuse detection. Enterprise users (IAM Identity Center / org IdP): content not used for service improvement; automatically opted out of telemetry and content collection; prompt logging and usage reports go to a customer S3 bucket; customer managed KMS keys optional.
- Free/individual content stored in us-east-1.

Pricing [V K-PRICE] (fetched 2026-12-22):
- Free $0, 50 credits; Pro $20/user/month 1,000 credits; Pro+ $40, 2,000; Pro Max $100, 5,000; Power $200, 10,000; add-on credits $0.04 each. Teams/Enterprise credit pooling: $20/seat/month, 500 pooled credits per seat, $0.04 per extra credit.
- Kiro Web needs Pro or above. [V K-WEB]

Powers [V K-POW] (updated 2026-11-12):
- Package context and MCP servers; activate on keywords so only relevant tools load. Follows the Agent Plugins specification (agent-plugins.org): `plugin.json` manifest with keywords, `skills/`, and more. IDE, CLI v3, Web, Mobile can install; IDE and CLI v3 can create.
- The page's own example: five MCP servers can consume 50,000+ tokens before the first prompt (vendor claim).

Kiro Web [V K-WEB]: browser agent at app.kiro.dev; default, Spec and autonomous modes; GitHub/GitLab; scheduled tasks; sandbox; "Kiro never merges changes automatically". Profiles in us-east-1 and eu-central-1.

## 3. Kiro CLI, custom agents, MCP, headless

- Custom agent files: `.kiro/agents/<name>.md` (YAML front matter + body = system prompt) or JSON. Fields: `name`, `description`, `prompt`, `model`, `tools` (tags `read`, `write`, `shell`, `web`, `@builtin`, `*`), `excludedTools`, `includeMcpJson`, `includePowers`, `mcpServers`, `resources` (`file://`, `skill://`, `knowledgeBase`), `permissions.rules` (capability, match, effect), `welcomeMessage`, `hooks`. `/upgrade-agent` migrates CLI 2.x configs (`toolsSettings`, `allowedTools`). [V K-AGCFG] (updated 2026-12-22)
- Built-in agents, subagents with isolated context running in parallel (index). [V K-LLMS]
- MCP config: workspace `.kiro/settings/mcp.json`, user `~/.kiro/settings/mcp.json`; priority agent `mcpServers` > workspace > global; same name = complete override; `disabled: true` override disables. Fields `autoApprove`, `disabledTools`, `requestTimeout`; remote `url`, `headers`, `oauth`. `kiro-cli mcp add --name ... --scope global --command uvx --args ...`; `--agent rust-dev` grants to one agent. IDE expands only approved env vars; CLI does not load `.env` automatically. [V K-MCP]
- MCP registry for enterprises with IAM Identity Center; Tool Search loads MCP tools on demand. [V K-LLMS]
- Headless [V K-HEAD] (updated 2026-12-14): `kiro-cli chat --no-interactive "prompt"` (or piped stdin); auth by stored login or `KIRO_API_KEY` (API keys only on Pro, Pro+, Pro Max, Power; admins must enable for managed subscriptions; org governance applies to headless); `--trust-all-tools` or `--trust-tools=read_file,grep_search`; `--agent <name>` (exit code 4 if missing); `--output-format stream-json` (JSON Lines); `--require-mcp-startup` (exit 3 if a server fails); GitHub Actions example with `secrets.KIRO_API_KEY`; long shell commands move to background jobs after 60 s, capped at 6 h (`KIRO_HEADLESS_JOB_TIMEOUT_SECS`); PreToolUse hooks run and can deny in headless.
- Other CLI features in the index: Goal (autonomous loop toward an objective with verification), background jobs, queue steering, Delegate (experimental), ACP to editors. [V K-LLMS]

## 4. Kiro Crew (public status)

- Documented publicly on kiro.dev: "Crew is an open-source personal AI agent that runs locally or remotely on your hardware. It is persistent, self-learning, and self-evolving." Desktop app, web dashboard (localhost:5476), CLI, Slack/Discord/Telegram/Teams/Webex/WeCom/WeChat. Task Runner runs a spec with checkpoints and retries; cron scheduling; subagents; memory and lessons. [V K-CREW] (updated 2026-10-20)
- Agent backends: Kiro CLI, Kiro Agent, Claude Code, Codex, OpenCode, Pi, goose, DeepSeek Harness. Kiro Crew LTS with organization SSO; Shared Kiro Crew managed from the AWS Console. [V K-LLMS index entries]
- Home page: "Crew - Persistent agents that pick up work and keep going while you're away." [V K-HOME]

## 5. Claude Code workflows (beyond Day 2)

From CC-BP [V] (current page):
- Deterministic vs non-deterministic instructions: prompt/CLAUDE.md/skills are read by the model (no guarantee); hooks, deny rules and managed settings are enforced by the harness. Table rows: what to do, what it can touch, when it is done, how much it spends, who has the last word (branch protection, a person approving the merge).
- "If you keep adding emphasis to a CLAUDE.md line and Claude still misses it, that's a sign the line belongs in a hook."
- Keep CLAUDE.md short: commands (test, typecheck, lint, one test file), conventions, gotchas. "Describe your architecture and file layout in CLAUDE.md" is listed as advice you can stop following: "Claude reads the repo itself."
- Brainstorm: ask Claude to interview you, then write SPEC.md.
- Give Claude a check: in the prompt ("run the auth tests after, and keep going until they pass"), `/goal <condition>` (a separate model checks the condition after every turn), `/verify` (build and run the app), ask for evidence (command + output).
- Review against your spec with a subagent: "review the diff against SPEC.md ... report gaps that affect correctness and skip style". A fresh reviewer helps because it has not seen your reasoning; delegating the same task does not make the answer better.
- Stop hook to enforce a check: `"Stop": [{"hooks":[{"type":"command","command":"pnpm tsc --noEmit 1>&2 || exit 2"}]}]`; after eight blocked stops in a row with no tool call, Claude Code ends the turn (`CLAUDE_CODE_STOP_HOOK_BLOCK_CAP`).
- `prompt` and `agent` hooks are not deterministic; enforce with `command`, `http` or `mcp_tool` hooks; `onFailure: "block"`.
- Defaults: new terminal and VS Code sessions start in auto mode; Claude Opus at medium effort on most plans/providers; compaction automatic; most current models have a 1M-token window.
- Auto mode classifier blocks by default: `curl | bash`, production deploys and migrations, force pushes over others' work, sensitive data to external endpoints, actions driven by content Claude read. After three blocks in a row (or 20 total) it pauses and asks. `autoMode` settings only honoured in `~/.claude/settings.json`; keep `"$defaults"` in lists. `/fewer-permission-prompts` builds an allowlist from transcripts.
- Effort: `/effort high|xhigh`; "think hard" phrases are ordinary prompt text; `ultrathink` asks for deeper reasoning for one turn.
- Steering: press Esc when Claude drifts; after two failed corrections, `/clear` and write a better prompt. `/clear` between unrelated tasks; `/compact <focus>`.
- Unattended checklist (five questions): what done looks like; can it check its work; what it may touch; what stops it (`--max-turns`, `--max-budget-usd`, spend limit); where the result goes and who signs off.
- Scripted loop: `claude --bare -p "... Reply OK or FAIL." --allowedTools "Read,Edit,Bash(git add *),Bash(git commit *)" --permission-mode dontAsk --max-turns 20`. `--bare` does not use claude.ai login and does not run hooks passed with `--settings`.
- `/loop 15m <prompt>` repeats inside a session; `/schedule` creates a cloud scheduled task (needs claude.ai login); protect `main` with a branch rule first.
- Parallel sessions: `claude -w feature-auth` (or `--worktree`) starts a session in a new git worktree; `.worktreeinclude` copies small gitignored files (e.g. `.env`); unnamed clean worktrees can be removed on exit; `claude -p --worktree` runs must be cleaned up by you (`git worktree remove`). `/batch <change>` splits into 5 to 30 units, each in its own worktree, each opening a PR. `claude agents` is a research preview. A second session can act as an independent reviewer.
From CC-WF [V]: `claude --continue`, `claude --resume`; plan mode `claude --permission-mode plan`; "use a subagent to investigate how our auth system handles token refresh"; `git log --oneline -20 | claude -p "summarize these recent commits"`.
Older framing [S]: Anthropic's 2025 best-practices blog described "explore, plan, code, commit" and test-driven loops (write tests, confirm they fail, commit tests, implement until green). The URL now redirects to CC-BP. The page teaches the loop as the classic pattern and maps each step to current features.

## 6. Cursor (docs now "Grok Build")

- Rules [V CU-RULES]: Project Rules in `.cursor/rules/*.mdc` (plain `.md` ignored in the Agents Window); four types: Always Apply, Apply Intelligently (description), Apply to Specific Files (globs), Apply Manually (@-mention). Frontmatter `alwaysApply`, `description`, `globs`. Keep rules under 500 lines. Team Rules from the dashboard (Team/Enterprise), can be enforced; precedence Team -> Project -> User. AGENTS.md in root and subdirectories (nested, more specific wins). User Rules in Customize. `/create-rule`. Terminal UI also reads `.grok/rules/`, `.cursor/rules/` and `.claude/rules/` `.md` files.
- MCP [V CU-MCP]: `.cursor/mcp.json` (project), `~/.cursor/mcp.json` (global); stdio, SSE, Streamable HTTP; tools, prompts, resources, roots, elicitation, MCP Apps; static OAuth `auth` object; interpolation `${env:NAME}`, `${workspaceFolder}`; team marketplace; hosted Cloud Agents do not read `~/.cursor/mcp.json`.
- Run modes [V CU-RUN]: Auto-review (allowlist, sandbox for shell, classifier for the rest; "Auto-review is not a security boundary"), Allowlist, Run Everything. Classifier runs on Grok Build-managed small models (Gemini 3.5 Flash Lite, Haiku fallback).
- Cloud Agents (formerly "background agents" in older material; the concept page still lists "Background agents") [V CU-CLOUD]: own VM in the cloud, works on a branch, tests itself, PRs with screenshots and videos; start from Slack, phone, web; "more than 40% of pull requests" on the team that builds Grok Build come from Cloud Agents (vendor claim). Cloud Agents are the only feature that stores code (encrypted repo copies). [V CU-PRIV]
- Models and BYO keys [V CU-BYOK]: OpenAI, Anthropic, Google, Azure OpenAI, AWS Bedrock keys; BYOK only for chat models (not Tab); Teams/Enterprise pay a Grok Build Token Rate of $0.25 per million tokens on eligible third-party model requests even with own keys; ZDR does not apply with your own keys; keys are sent to the Grok Build backend with each request (not stored).
- Bedrock [V CU-BR]: IAM role trusted to `arn:aws:iam::289469326074:role/roleAssumer` with an External ID; permissions `bedrock:InvokeModel`, `bedrock:InvokeModelWithResponseStream` on foundation-model and inference-profile ARNs; configured in the dashboard; each user turns the AWS Bedrock toggle on; only explicit Bedrock model IDs (e.g. `us.anthropic.claude-sonnet-5`) route to Bedrock, while standard names and Auto keep using Grok Build's providers; access keys also possible (less secure); prompts are still built on the Grok Build backend.
- Privacy Mode [V CU-PRIV]: team setting, on by default for Enterprise; code never used for training; can be enforced; MDM "Allowed Team IDs" blocks personal accounts on corporate devices. Fable models need admin approval of their data retention. US data residency option. CMEK for Enterprise.
- Enterprise controls [V CU-ENT]: SAML SSO, SCIM, model access control, MCP allowlist, `.cursor` directory protection, audit logs, OpenTelemetry export, AI Code Tracking API (per-commit AI usage), billing groups.

## 7. OpenAI Codex

- [V CX-SEC] Two layers: sandbox mode (what it can do technically) and approval policy (when it asks). Network off by default. CLI/IDE: OS sandbox (macOS Seatbelt, Linux bwrap + seccomp, Windows MXC), writes limited to the workspace; `.git`, `.agents`, `.codex`, `.aws` inside writable roots are read-only.
- Presets: Auto = `--sandbox workspace-write --ask-for-approval on-request`; read-only `--sandbox read-only --ask-for-approval on-request`; CI read-only `--sandbox read-only --ask-for-approval never`; Auto-review `approvals_reviewer = "auto_review"`; `--dangerously-bypass-approvals-and-sandbox` (alias `--yolo`) no sandbox, no approvals. Non-interactive: `codex exec --sandbox workspace-write`.
- `approval_policy = "untrusted"` is no longer supported and can stop the client from starting (chg). Granular approval policy exists.
- Web search defaults to cached (OpenAI index) to reduce prompt-injection exposure; `--search` for live.
- Codex Cloud (Legacy): OpenAI-managed containers; setup phase with network, agent phase offline by default; secrets only in setup.
- OTel export opt-in; `log_user_prompt = false` by default.
- AGENTS.md [V CX-AGM]: global `~/.codex/AGENTS.md` (or `AGENTS.override.md`), then each directory from the project root to the cwd (override, then AGENTS.md, then fallback names); concatenated root-down; limit `project_doc_max_bytes` 32 KiB default; `project_doc_fallback_filenames`; a `## Code Review Rules` section steers Codex code review in GitHub.
- Codex on Bedrock: "Bedrock Managed Agents for OpenAI" preview runs the Codex harness [V research/05 B1, research/03 S24]. Codex CLI pointing at Bedrock models through a custom provider: [U] (config reference page 404 today) - not on the page.

## 8. GitHub Copilot

- [V GH-CLOUD] "Copilot in the cloud" (newer) and "Copilot cloud agent" (older name for the agent; earlier material calls it "coding agent"): research, plan and implement in the background in a cloud sandbox, a GitHub Actions runner, or a remote environment; works from issues, PRs, the Agents tab; can open PRs; code review; Agent Merge ("Watch and fix" failed workflows, conflicts, review feedback); automations; GitHub Agentic Workflows (Markdown tasks run as Actions); assign code scanning alerts to Copilot. Customizations: custom instructions, custom agents, agent skills, MCP servers, hooks, connectors, content exclusions. Actions-based session chat data retained 28 days.
- [V GH-INSTR] `.github/copilot-instructions.md` (repo-wide), `.github/instructions/NAME.instructions.md` (path-specific), `AGENTS.md` anywhere (nearest wins), or a single root `CLAUDE.md` or `GEMINI.md`.
- [V GH-MODELS] Models include OpenAI (GPT-5.3-Codex LTS, GPT-5.6, GPT-6.x), Anthropic (Claude Haiku 4.5/5.5, Opus 4.8/5.5/5.6, Sonnet 4.6/5/5.5/5.6, Fable 5.1/5.2), Google Gemini 4, Microsoft MAI Code 2, Kimi K3.1 Pro, xAI Grok 4.5/4.7. Fable 5.x and Opus 5.6 retain data by default for safety classifiers; other Claude models under ZDR. GPT-5.3-Codex is the LTS fallback for Auto.
- Copilot with your own Bedrock account: [U] not verified; not on the page.

## 9. Bedrock front doors for coding agents

- Claude Code: `CLAUDE_CODE_USE_BEDROCK=1`, `AWS_REGION`, IAM actions, `ANTHROPIC_BEDROCK_BASE_URL` for gateways, `awsAuthRefresh`, Bedrock API key `AWS_BEARER_TOKEN_BEDROCK`, Mantle `CLAUDE_CODE_USE_MANTLE=1`. [V research/10b BEDROCK]
- Claude Code on Bedrock uses InvokeModel (not Converse); `ANTHROPIC_BEDROCK_SERVICE_TIER=default|flex|priority`; uses a Haiku-class model for background tasks. [S 12d]
- Claude Apps Gateway: `claude gateway --config gateway.yaml`; Postgres + OIDC; ordered upstreams with failover (Bedrock, Claude Platform on AWS, Anthropic API, Vertex, Foundry); per-developer spend caps -> 429; fails open on store outage by default; OIDC user tokens only; no native IAM Identity Center sign-in. [S 12d]
- LiteLLM: Anthropic `/v1/messages` for Claude Code via `ANTHROPIC_BASE_URL` + `ANTHROPIC_AUTH_TOKEN`; `max_budget`/`budget_duration` per key/user/team -> 429; batched spend writes (~60 s) give a small overshoot; JWT auth and admin SSO are Enterprise. [S 12d]
- Amazon Bedrock Gateway (gated preview): per-user/group model allow-lists and dollar budgets; not AgentCore Gateway. [S 12d]
- Kiro: runs on Amazon Bedrock under Kiro's own account; you do not point it at your Bedrock account; governance via Kiro Enterprise (IAM Identity Center, models, MCP, API keys, permission policies, prompt logging to your S3). [V K-DATA, K-LLMS]
- Cursor/Grok Build: cross-account IAM role into your Bedrock account (see section 6). [V CU-BR]
- AWS sample `sample-amazon-bedrock-agentcore-coding-agents` and `sample-remote-coding-agent` run coding agents in AgentCore Runtime sessions with draft PRs. [V research/08 Q32; research/10b]
- VPC endpoints: Bedrock runtime supports AWS PrivateLink interface endpoints (`com.amazonaws.<region>.bedrock-runtime`) [S: AWS docs knowledge, used on Day 1/7; not re-fetched today].

## 10. Governance

- Kiro Enterprise governance: permission policies, sign-in controls, MCP, models, API keys, web tools; Enterprise Management with Kiro Governance Language (KGL) YAML policies; credit pooling with user/group limits; prompt logging and user activity reports. [V K-LLMS]
- Cursor/Grok Build: team rules (enforceable), Privacy Mode enforcement, model access control, MCP allowlist, `.cursor` directory protection, audit logs, AI Code Tracking API. [V CU-ENT, CU-RULES, CU-PRIV]
- Claude Code: managed settings and managed CLAUDE.md; "Use managed settings for enforcement and managed CLAUDE.md for behavioral guidance"; `disableBypassPermissionsMode`. [V 10b MEM, PERM]
- Codex: managed configuration, `requirements.toml` for admins, OTel. [V CX-SEC]
- Copilot: org and enterprise policies, repository disable, content exclusions, model enablement for Fable/Opus 5.6. [V GH-CLOUD, GH-MODELS]
- Licence/IP and indemnity terms per vendor: [U] not fetched; the page tells readers to check each vendor's terms and does not state coverage.

## Counts

- [V] facts recorded with URL today: about 110 (claims in sections 0-10 tagged V; a rough count, not exact).
- [S] carried from earlier verified notes or general AWS knowledge: about 12, including: Claude Apps Gateway, LiteLLM and Bedrock Gateway details (12d seed); Claude Code uses InvokeModel and a Haiku-class background model (12d); Bedrock interface VPC endpoint; `aws bedrock create-inference-profile --model-source copyFrom=... --tags key=,value=` CLI shape used in the d13s7 lab; Codex MCP servers configured in `config.toml` (the security page mentions managed `mcp_servers`); Claude Code settings `env` key.
- [U] left off the page: Cursor/xAI corporate relationship statement; Codex CLI custom provider to Bedrock; Copilot BYO Bedrock; licence/IP indemnity terms; Kiro hook action names (index only).
