# Deep dive E (day13) - visuals brief for the VISUALS agent

Content agent wrote `content_a.html` (d13s1-d13s3), `content_b.html` (d13s4-d13s6), `content_c.html` (d13s7, d13s8, d13cp, d13recap, flash, qabank, sources), `terms.js` and `research/12e-ai-dev-tools.md`. Every fact below is on the page and in research/12e with its URL. Use plain ASCII, hyphens only, `&#8594;` arrows in HTML, short labels, prefixed helper names (e.g. `d13pill`). Dates: "as of Dec 2026".

Placeholders (9): widgets `w-d13tools`, `w-d13rules`, `w-d13gov`; animations `a-d13ladder`, `a-d13spec`, `a-d13loop`, `a-d13review`; diagrams `dg-d13kirocfg`, `dg-d13bedrock` (the swappable-slot diagram for this page).

---

## 1. `w-d13tools` (d13s1) - filterable tool matrix

What: a table of 5 tools x 8 attributes with filter chips. Rows: Kiro, Claude Code, Cursor, OpenAI Codex, GitHub Copilot. Filters (toggle chips, AND logic): "IDE agent", "CLI agent", "Cloud agent", "Review bot", "Reads AGENTS.md", "Runs on my Bedrock account", "Headless/CI". Rows that do not match dim (opacity .35), they are not removed. A search box is optional.

Columns and cell values (keep cells short; tooltip `title` with the longer text):

| Tool | Surfaces | Models (examples) | MCP config | Rules file | Cloud / background agent | Headless | Bedrock |
|---|---|---|---|---|---|---|---|
| Kiro | IDE, CLI, Web, Mobile, Kiro Crew, Agent Client Protocol editors | Claude, GPT-5.6/6.x, Grok 4.7, open weight (Ergo, Kimi K3, MiniMax, GLM-5, DeepSeek, Qwen), Auto | `.kiro/settings/mcp.json` + `~/.kiro/settings/mcp.json` + agent `mcpServers` | `.kiro/steering/*.md`, AGENTS.md | Kiro Web autonomous mode; Kiro Crew Task Runner | `kiro-cli chat --no-interactive` | Runs on Bedrock in Kiro's account (tooltip: "Kiro is powered by Amazon Bedrock"; govern via IAM Identity Center) |
| Claude Code | Terminal, VS Code, desktop app, cloud scheduled tasks, GitHub Actions | Claude (Opus, Sonnet, Haiku, Fable) | `.mcp.json` (project), `~/.claude.json` (local/user) | `CLAUDE.md`, `.claude/rules/` | Cloud scheduled tasks (`/schedule`, needs claude.ai login) | `claude -p` | Direct: `CLAUDE_CODE_USE_BEDROCK=1` + IAM |
| Cursor | Agents Window (desktop), Terminal UI (`grok`), Cloud Agents, PR review | OpenAI, Anthropic, Gemini, SpaceXAI, Cursor models; BYO keys | `.cursor/mcp.json`, `~/.cursor/mcp.json` | `.cursor/rules/*.mdc`, AGENTS.md | Cloud Agents (own VM, opens PR) | Terminal UI headless | Cross-account IAM role + per-user toggle; explicit Bedrock IDs only |
| OpenAI Codex | ChatGPT desktop app, CLI, IDE extension, Codex Cloud, GitHub review | OpenAI models | `config.toml` | AGENTS.md (chain, 32 KiB default) | Codex Cloud | `codex exec` | Bedrock Managed Agents for OpenAI (Preview) runs the Codex harness; CLI-to-Bedrock not verified |
| GitHub Copilot | IDEs, Copilot CLI, Copilot app, GitHub.com + Mobile, code review | OpenAI, Anthropic (Claude), Google, Microsoft, Moonshot, xAI | repo and personal MCP settings | `.github/copilot-instructions.md`, `*.instructions.md`, AGENTS.md | Copilot in the cloud (cloud sandbox, Actions runner, remote) | Copilot CLI; Agentic Workflows in Actions | Not documented (show "-" with tooltip "not documented on the pages checked") |

Filter truth table (for the chips): IDE agent = Kiro, Claude Code (VS Code), Cursor, Codex (IDE extension), Copilot. CLI agent = all five. Cloud agent = Kiro, Claude Code (scheduled tasks), Cursor, Codex, Copilot. Review bot = Claude Code (GitHub Actions), Cursor (PR review), Codex (GitHub review), Copilot (code review); Kiro: no (dim). Reads AGENTS.md = Kiro, Cursor, Codex, Copilot; Claude Code = "only when there is no CLAUDE.md" (mark partial with a hollow dot). Runs on my Bedrock account = Claude Code, Cursor; Codex = preview only (partial); Kiro = "Bedrock, Kiro's account" (partial). Headless = all five.
Footer line: "As of Dec 2026. Sources: each vendor's docs, read 2026-12-22."
Test hook: root has `.d13chip` buttons and `tr[data-tool]`; clicking "Runs on my Bedrock account" leaves 2 rows undimmed plus 2 partial.

## 2. `a-d13ladder` (d13s1) - autonomy ladder

What: six rungs, bottom to top, each lighting in turn with a caption; on the right a meter "Who approves each change" that moves from "You, per keystroke" to "You, at the PR". Steps (n=6):
1. Autocomplete (Tab): "You accept each suggestion." Example: Cursor Tab.
2. Chat / ask: "It explains and proposes; you edit." Example: ask modes.
3. IDE agent, supervised: "It edits; you accept per file or hunk." Example: Kiro Supervised.
4. IDE/CLI agent, auto-approve: "Rules decide; a model approves routine actions." Examples: Kiro Approve for me, Claude Code auto mode, Cursor Auto-review, Codex Auto-review.
5. Headless in CI: "Pre-approved tools only, turn and budget caps." Examples: `claude -p --permission-mode dontAsk`, `kiro-cli chat --no-interactive --trust-tools`, `codex exec`.
6. Cloud agent: "Works on a branch on its own VM; you review the PR." Examples: Kiro Web autonomous mode (never merges), Cursor Cloud Agents, Copilot in the cloud.
Predict prompt before step 4: "Is a model-approved action a security boundary?" reveal: "No. Cursor's docs: Auto-review is not a security boundary. Deny rules first."
Final caption: "Higher rungs need stronger deterministic controls: deny rules, sandboxes, branch protection."

## 3. `a-d13spec` (d13s2) - Kiro spec flow with hooks

Lanes left to right: Prompt -> requirements.md -> design.md -> tasks.md -> implementation (waves) -> hooks. Steps (n=8):
1. Prompt: "Add rate limiting to the public API" (dashed box = idea).
2. requirements.md appears: two user stories with acceptance criteria lines (generic text: "WHEN ... THEN the system SHALL ..." is NOT verified for Kiro: do not use EARS wording; use "Story: As an API client... / Acceptance: returns 429 after N requests"). Badge "Review" (you comment, Kiro revises).
3. design.md: a tiny box diagram (middleware -> token bucket -> store) and a sequence line; badge "Review".
4. tasks.md: 4 tasks; task 2 has sub-task 2.1* (star = optional). Status chips "not started".
5. "Run all tasks": dependency graph; Wave 1 = tasks 1 and 3 run concurrently (both turn "in progress" at once).
6. Wave 2 = tasks 2 and 4 (depend on 1 and 3). Note "waves run one after another; tasks in a wave run concurrently".
7. Hook fires: "Post Task Execution -> run npm test" after each task; one test fails, Agent Stop hook says "keep working" (block decision = keep going), task re-runs, passes.
8. All tasks complete; parent task completes when required sub-tasks are done (2.1* did not block). Caption: "Spec files live in .kiro/specs/rate-limiter/ and are committed."
Side toggle (optional): "Quick Spec" collapses steps 2-4 into one step with no Review badges.
Facts: three files; Requirements-First or Design-First; Bugfix Specs use bugfix.md (current/expected/unchanged behaviour); waves; optional `*`; Post Task Execution hook trigger exists; Agent Stop "block" = continue.

## 4. `dg-d13kirocfg` (d13s3) - where Kiro configuration lives

Arch diagram, no AWS service icons needed except `user` and `client`; use `ab` tiles. Groups: `box` "Workspace (.kiro/, committed)", `box` "User home (~/.kiro/)", `ext` "Kiro service (runs on Amazon Bedrock)".
Nodes: workspace tiles `steering/` (ab:'ST'), `specs/` (ab:'SP'), `hooks/` (ab:'HK'), `agents/` (ab:'AG'), `settings/mcp.json` (ab:'MC'); home tiles `~/.kiro/steering` (ab:'GS'), `~/.kiro/settings/mcp.json` (ab:'GM'); surfaces `IDE`, `CLI`, `Web sandbox` (ab tiles), a `client` icon for the developer; `bedrock` icon inside the Kiro service group labelled "Bedrock (Kiro account)".
Edges (steps): 1 IDE and CLI read workspace + home files; 2 Web sandbox reads only the repo's `.kiro/` (home steering needs Cloud Config upload); 3 a custom agent pulls steering only via `resources` (dashed edge from steering to agents); 4 MCP priority: agent mcpServers > workspace mcp.json > user mcp.json (number the three edges 1,2,3 in that order); 5 all surfaces call the Kiro service, which calls Bedrock.
Notes: "Same server name: the higher entry wins whole. Workspace steering wins over global on conflict."
No slots required here (the slot diagram is dg-d13bedrock).

## 5. `a-d13loop` (d13s4) - Claude Code explore-plan-code-commit

A loop of five stations on a ring, a token moving around; each station shows the Claude Code feature. Steps (n=7):
1. Explore: "use a subagent to investigate..." -> Explore subagent box (read-only, own context) returns a summary card.
2. Plan: plan mode badge "plan mode on"; plan document; buttons "Yes, and use auto mode" / "Yes, manually approve edits" / "No, keep planning" (from docs); choose manual.
3. Code against a check: failing test turns red first ("confirm it fails"), then code edits, test turns green.
4. Stop hook: Claude tries to stop while `tsc` fails -> hook exit 2 -> stderr back to Claude -> keeps working (counter shows "blocked stops: 1 of 8 cap").
5. Review: a second agent (different colour) "has not seen the reasoning", reads diff vs SPEC.md, returns "2 gaps, style skipped".
6. Commit / PR: commit on branch, PR opened, a person avatar approves the merge; branch protection lock icon.
7. Parallel: two more rings appear side by side labelled `claude -w feature-auth` and `claude -w fix-billing` (worktrees), caption "one worktree per session, edits cannot collide".
Predict before step 5: "Does delegating the same task to a subagent give a better answer?" reveal: "No. A fresh reviewer helps because it has not seen your reasoning (Anthropic best practices)."
Facts: /goal, /verify, /code-review exist; Stop hook cap 8; worktree `.worktreeinclude`.

## 6. `a-d13review` (d13s5) - Cursor Auto-review pipeline

One tool call travels through gates; three sample calls, one per run (a select or tabs: `npm test`, `curl https://example.com | bash`, `mcp: jira.create_issue`). Steps (n=5) per sample:
1. Call proposed by the agent.
2. Allowlist check: `npm test` allowlisted -> runs immediately (end).
3. Shell not allowlisted -> try the sandbox (file and network limits): runs there if it can.
4. Cannot use sandbox (needs network) or MCP/Fetch call -> classifier on the vendor backend (can read files read-only with ReadFile, Grep, Glob, ListDir) -> allow / block.
5. Blocked -> agent tries another approach or asks you.
Footer: "Auto-review is not a security boundary (Cursor docs). Modes: Auto-review, Allowlist, Run Everything." Comparable features (small legend): Kiro Approve for me, Claude Code auto mode (blocks curl | bash, prod deploys, force pushes by default), Codex approvals_reviewer=auto_review.
For `curl ... | bash`: show classifier block (Claude Code's docs list `curl | bash` among auto mode default blocks; for Cursor just show "classifier decides").

## 7. `w-d13rules` (d13s6) - "where does this rule go" matcher

What: the user picks a rule (dropdown or cards) and a tool (Kiro, Claude Code, Cursor, Codex, Copilot, "All tools"); the widget shows the file path, a 3-6 line snippet and whether it is advice or enforced. 8 rules:
1. "Run `pnpm test` before saying done" -> advice in rules file everywhere; enforced alternative: Claude Code Stop hook (`pnpm test 1>&2 || exit 2`), Kiro Agent Stop or Post Task Execution hook.
2. "API handlers must validate input with zod" (path-scoped) -> Kiro steering `fileMatch: "app/api/**/*"`; Claude Code `.claude/rules/api.md` with `paths:`; Cursor `.cursor/rules/api.mdc` with `globs:`; Codex nested `app/api/AGENTS.md`; Copilot `.github/instructions/api.instructions.md`.
3. "Never read .env" -> enforced: Claude Code `permissions.deny: ["Read(./.env)"]`; Kiro capability rule in `permissions.yaml` (deny) or Pre Tool Use hook; Codex: keep secrets out of the workspace (sandbox protects `.aws`, `.git`, `.codex`); Cursor: sensitive-file controls (Enterprise); Copilot: content exclusions. Label "enforced".
4. "Our product is a B2B invoicing app" (context) -> Kiro `product.md` foundation steering; others: root AGENTS.md / CLAUDE.md / always-apply rule / copilot-instructions.md.
5. "Never run terraform apply" -> enforced hook: Kiro Pre Tool Use exit 2; Claude Code deny `Bash(terraform apply *)`; Codex approval + sandbox; Cursor Allowlist mode / enforcement hooks.
6. "Use this migration checklist when asked" (on demand) -> Kiro `inclusion: manual` (#name) or a skill; Claude Code skill; Cursor Apply Manually rule (@-mention); Copilot custom agent or skill; Codex: a skill or nested file.
7. "Same rules for every tool" -> root AGENTS.md (Kiro: always included; Cursor, Codex, Copilot read it; Claude Code: `@AGENTS.md` import from CLAUDE.md).
8. "Org-wide, users cannot switch off" -> Cursor enforced Team Rules; Claude Code managed settings / managed CLAUDE.md; Kiro Enterprise Management policy (KGL) or MDM-pushed `~/.kiro/steering`; Copilot org instructions/policies; Codex managed configuration.
Each result shows a chip "advice (model reads it)" or "enforced (tool or host applies it)".
Test hook: selecting rule 3 + Claude Code shows text containing `Read(./.env)`.

## 8. `dg-d13bedrock` (d13s7) - developer tools reaching Bedrock, swappable front door

Arch diagram, w about 900, h about 460. Groups: `corp` "Developer laptops and CI" (left), `ext` "Tool vendor" (top middle, only shown for some slots), `cloud` "AWS Cloud" containing `account` "Your AWS account" with `region` "us-east-1"; optional `vpc` "CI VPC" inside the account.
Nodes: `users` "Developers"; `client` "Claude Code"; `client` "Cursor" (ab:'CU' if a distinct tile is better); `app` "CI runner" (in the VPC); slot node "Front door" (slot:'door'); `idc` "IAM Identity Center"; `iam` "IAM role"; `bedrock` "Bedrock"; `cloudtrail` "CloudTrail"; `privatelink` "VPC endpoint" (bedrock-runtime); `costexplorer` "Cost Explorer"; `s3` "Invocation logs" (dim unless enabled).
Slot `door` ("Front door") options:
- `direct` "Direct IAM" (default): Developers -> IAM Identity Center (SSO profile, awsAuthRefresh) -> Bedrock. Steps: 1 SSO sign-in; 2 Claude Code signs InvokeModel with the developer's role; 3 CloudTrail records each developer; 4 cost split by application inference profile per team. Note: "No per-developer dollar cap in Bedrock; per run use --max-budget-usd."
- `cag` "Claude Apps Gateway": front-door tile ab:'CAG' col:'#d97757' (runs in your account, e.g. on ECS; Postgres tile ab:'PG'); Developers sign in with OIDC (IdP tile `ext` ab:'IdP') -> gateway -> Bedrock with the gateway's IAM role. Steps: OIDC sign-in; per-developer budget check (429 when spent); ordered upstreams with failover (second Region dashed); CloudTrail sees the gateway role. Notes: "Needs Postgres and an OIDC IdP; no native IAM Identity Center sign-in; fails open on store outage by default; Claude clients only." (source research/12d, as of Dec 2026)
- `litellm` "LiteLLM proxy": tile ab:'LL' col:'#3b5bdb'; virtual keys; `ANTHROPIC_BASE_URL` + `ANTHROPIC_AUTH_TOKEN`; budgets `max_budget` / `budget_duration` -> 429; note "spend writes batched about 60 s: small overshoot; SSO/JWT are Enterprise".
- `vendor` "Vendor-assumed role (Cursor)": `ext` group "Tool vendor AWS account" with tile ab:'VR' "roleAssumer"; edge "AssumeRole + External ID" (token, dashed) to your IAM role; then Bedrock. Notes: "Only explicit Bedrock model IDs route here; prompts are built on the vendor backend; AWS cost in your bill, not in the vendor dashboard."
- `kiro` "Tool on Bedrock in its account (Kiro)": your account shows only IAM Identity Center and S3 (prompt logs); Bedrock sits in an `ext` group "Kiro service account". Notes: "You govern through Kiro Enterprise (models, MCP, permissions, credit limits), not Bedrock model access."
Second slot `ci` ("CI path"): `internet` "Over the internet" (default) vs `vpce` "VPC endpoint" (CI runner -> privatelink -> Bedrock; note "endpoint policy can restrict principals and actions").
`na` combination: `door=kiro` + `ci=vpce` -> na: "Kiro calls Bedrock from its own service account, so your VPC endpoint is not on its path."
Label hygiene: put edge labels with `lp`, keep node labels to 1-2 words.

## 9. `w-d13gov` (d13s8) - governance checklist

What: an interactive checklist grouped into 7 layers; each item has a checkbox, a "why" tooltip and per-tool hints (small tags K, CC, CU, CX, GH). Progress bar per layer and overall; "Copy as Markdown" button that copies the checked state as a task list. Persist state in localStorage key `d13gov`.
Items:
- Shared rules: root AGENTS.md with build/test/lint commands; tool files import or extend it (CLAUDE.md `@AGENTS.md`); rules reviewed like code (Kiro: "treat steering changes like code changes"); no secrets in rules files.
- Permissions: deny reading `.env` and `secrets/**` (CC deny rules; K permissions.yaml; CX sandbox protected paths); ask before `git push`; disable bypass modes (CC `disableBypassPermissionsMode`); headless runs use explicit tool lists (CC `--allowedTools` + `dontAsk`; K `--trust-tools`; CX `read-only` + `never` for review jobs).
- Hooks and sandboxes: block infra applies and force pushes (K Pre Tool Use exit 2; CC deny + hook); Stop hook runs typecheck/tests; network off by default where possible (CX default).
- Review gates: branch protection on main; agents open PRs and never merge (K Web "never merges automatically"); untrusted PRs: CC `--bare`; reviewer bot enabled.
- Data and privacy: enterprise sign-in only (K IAM Identity Center; CU SSO/SCIM + Allowed Team IDs MDM); training/service-improvement off (K enterprise default; CU Privacy Mode enforced); review models with data retention (Fable, Opus 5.6 notes); prompt logs to your bucket (K S3); invocation logging decision on Bedrock.
- Cost: credit pools with user limits (K); gateway budgets (CAG, LiteLLM); per-run caps (CC `--max-budget-usd`, `--max-turns`); tags / application inference profiles per team.
- Measurement and onboarding: pilot with outcome metrics (lead time, review time, change failure rate); usage APIs (CU AI Code Tracking API; K user activity reports; CX OTel); pairing for new users; licence/IP and data-use terms reviewed per vendor (note: "not verified in this guide").
Test hook: `#w-d13gov input[type=checkbox]` count >= 20; checking one updates `.d13gov-pct`.

---

## Quiz seeds (5 per section, 10 for d13cp) - scenario style

- d13s1: BYOK in Cursor still routes via vendor backend; which tools read AGENTS.md; Kiro runs on Bedrock in Kiro's account; review bot as low-risk first step; cloud agent definition.
- d13s2: three spec files and bugfix.md; inclusion modes (fileMatch vs auto vs manual); custom agents need `resources` for steering; File Save hook fires on agent changes only; Accept file changes was Autopilot and still asks before un-allowed commands; waves.
- d13s3: MCP priority agent > workspace > user, same-name replaces whole; `--trust-tools` vs `--trust-all-tools`; exit code 4 missing agent; `tools` vs `permissions`; KIRO_API_KEY needs Pro+ and admin enablement; Kiro Crew is open source and documented.
- d13s4 (CCAR-F weight): plan mode for approach review; worktrees for parallel; Stop hook exit 2; fresh reviewer vs delegation; five unattended questions; "think hard" vs effort; `/clear` after two failed corrections; plan mode shell commands can still change files.
- d13s5: `.mdc` required; four rule types; Team Rules enforced and precedence; Bedrock toggle only for explicit IDs; Privacy Mode not covering own keys; Cloud Agents store code; Auto-review not a security boundary.
- d13s6: Codex sandbox vs approval; CI preset read-only + never; AGENTS.override.md; 32 KiB limit; Copilot file locations; Copilot can use Claude; `approval_policy = "untrusted"` retired.
- d13s7: direct IAM vs gateway for per-dev caps; CloudTrail sees gateway role; IAM actions list; application inference profile per team; Haiku-class background model; VPC endpoint for CI; Bedrock Gateway preview vs AgentCore Gateway.
- d13s8: advice vs enforced; secrets in steering; untrusted PR config (`--bare`); outcome metrics vs lines of code; enforced team rules / managed settings.

## Flashcard seeds (25-40)

Use facts from the recap list and tables: Kiro spec files; steering modes; Kiro modes; Kiro pricing tiers (dated); MCP priority; headless flags and exit codes; Claude Code loop steps; Stop hook; worktree commands; `/batch`; Cursor rule types; Cursor Bedrock behaviour; Privacy Mode; Codex presets; AGENTS.md chain; Copilot files; Copilot in the cloud environments; Claude Code Bedrock env vars and IAM actions; CAG vs LiteLLM; governance layers.

## Exam items seeds (12-18, `s` = section id)

Weight toward d13s4 (CCAR-F) and d13s8 (AIB-C01 adoption and governance), 2 each for the other sections.
