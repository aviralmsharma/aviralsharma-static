# 10b - Claude Code and Claude Agent SDK: verified facts

Research date: 2026-12-22. Purpose: study guide input, plus prep for the Claude Certified Architect - Foundations exam ("Claude Code Configuration and Workflows" domain, 20%).

Tags: [V url] = read on that page today. [V-search url] = seen only in a search result snippet, page not fetched. [U ...] = unverified, with what was tried.

Short URL keys used below (all fetched as .md on 2026-12-22):

- MEM = https://code.claude.com/docs/en/memory.md
- SET = https://code.claude.com/docs/en/settings.md
- PERM = https://code.claude.com/docs/en/permissions.md
- PMODE = https://code.claude.com/docs/en/permission-modes.md
- HOOKS = https://code.claude.com/docs/en/hooks.md
- SUB = https://code.claude.com/docs/en/sub-agents.md
- SKILLS = https://code.claude.com/docs/en/skills.md
- CMDS = https://code.claude.com/docs/en/commands.md
- MCP = https://code.claude.com/docs/en/mcp.md
- HEADLESS = https://code.claude.com/docs/en/headless.md
- CLI = https://code.claude.com/docs/en/cli-reference.md
- GHA = https://code.claude.com/docs/en/github-actions.md
- SDKO = https://code.claude.com/docs/en/agent-sdk/overview.md
- SDKMIG = https://code.claude.com/docs/en/agent-sdk/migration-guide.md
- SDKPY = https://code.claude.com/docs/en/agent-sdk/python.md
- SDKSESS = https://code.claude.com/docs/en/agent-sdk/sessions.md
- BEDROCK = https://code.claude.com/docs/en/amazon-bedrock.md
- CMA = https://platform.claude.com/docs/en/managed-agents/overview.md

## 0. Exam caveat (read first)

The live docs on 2026-12-22 describe behavior that is newer than many study materials. Where an exam question uses older framing, know both:

- Custom commands are now merged into skills; `.claude/commands/` still works [V SKILLS].
- The Task tool was renamed to Agent in v2.1.63; `Task(...)` still works as an alias [V SUB].
- Subagents can now spawn nested subagents, up to three layers below the main conversation [V SUB]. Older material says subagents cannot spawn subagents.
- With v2.1.283 or later, auto mode is the built-in starting permission mode for interactive terminal and VS Code sessions [V PMODE]. Older material treats `default` as the starting mode.
- Agent SDK `settingSources`: briefly changed in SDK v0.1.0 to load no filesystem settings, then reverted. Omitting it now loads user, project and local settings, like the CLI [V SDKMIG]. Older material says "nothing loads by default".
- [U] I did not fetch the exam guide itself, so I cannot say which version of each behavior the exam tests.

## 1. CLAUDE.md memory

Locations, in load order from broadest to most specific [V MEM]:

| Scope | Path | Shared with |
|---|---|---|
| Managed policy | macOS `/Library/Application Support/ClaudeCode/CLAUDE.md`; Linux/WSL `/etc/claude-code/CLAUDE.md`; Windows `C:\Program Files\ClaudeCode\CLAUDE.md` | All users on the machine |
| User | `~/.claude/CLAUDE.md` (or `CLAUDE.md` in `CLAUDE_CONFIG_DIR`) | Only you, all projects |
| Project | `./CLAUDE.md` or `./.claude/CLAUDE.md` | Team, via source control |
| Local | `./CLAUDE.local.md` (add to `.gitignore`) | Only you, this project |

- Precedence model: files are concatenated, not overridden. Content goes from the highest directory down to the working directory, so instructions closer to the launch directory are read last. Within a directory, `CLAUDE.local.md` is appended after `CLAUDE.md` [V MEM].
- Files in parent directories load at launch. CLAUDE.md files in subdirectories load on demand, when Claude reads, writes or edits a file there [V MEM]. The filesystem root is skipped [V MEM].
- `CLAUDE.local.md` status: current and supported. "It loads alongside CLAUDE.md and is treated the same way." For multiple git worktrees, the docs suggest importing a file from your home directory instead [V MEM].
- Managed CLAUDE.md cannot be excluded with `claudeMdExcludes`. Managed settings can also inline content with the `claudeMd` key in `managed-settings.json` (honored only in managed/policy settings) [V MEM].
- Use managed settings for enforcement (for example `permissions.deny`, `sandbox.enabled`) and managed CLAUDE.md for behavioral guidance [V MEM].
- Size guidance: target under 200 lines per CLAUDE.md [V MEM].
- AGENTS.md: if the repo has `AGENTS.md` and no `CLAUDE.md`/`CLAUDE.local.md`, Claude reads `AGENTS.md`. If both exist, only CLAUDE.md files are read unless CLAUDE.md imports AGENTS.md [V MEM].

Imports [V MEM]:

- Syntax `@path/to/import`. Relative paths resolve relative to the importing file, not the working directory.
- Recursive imports, maximum depth four hops.
- Imports inside code spans and fenced code blocks are not parsed.
- On Windows use forward slashes (`@C:/Users/me/docs/x.md`).
- Imports that resolve outside the working directory ("external imports") trigger a one-time approval dialog.

`/memory` [V MEM] [V CMDS]: lists CLAUDE.md, CLAUDE.local.md and other memory locations across user and project scopes, opens a file in your editor (creating it if missing), and toggles auto memory (saves `autoMemoryEnabled` in `~/.claude/settings.json`).

`/init` [V MEM] [V CMDS]: generates a starter CLAUDE.md, or suggests improvements if one exists. `CLAUDE_CODE_NEW_INIT=1` gives an interactive multi-phase flow.

Auto memory [V MEM]: on by default in local sessions; stored at `~/.claude/projects/<project>/memory/`; loads the first 200 lines or 25KB of `MEMORY.md` each session.

`.claude/rules/` exists [V MEM]:

- Put topic `.md` files in `.claude/rules/`; discovered recursively; subdirectory rules load on demand.
- Path-scoped rules use YAML frontmatter `paths:` with globs (for example `"src/api/**/*.ts"`) and load only when Claude works on matching files.
- User-level rules: `~/.claude/rules/`. Symlinks supported.
- `--add-dir` directories do not load CLAUDE.md unless `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1` is set.

## 2. Settings and permissions

Files [V SET]:

| Scope | File | Who it affects |
|---|---|---|
| User | `~/.claude/settings.json` | You, every project |
| Shared project | `.claude/settings.json` | Everyone (commit it) |
| Project local | `.claude/settings.local.json` | You, this project; Claude Code adds it to global git excludes when it creates the file |
| Managed | `managed-settings.json`, MDM/OS policy, or server-managed settings from the claude.ai admin console | Organization |

- `~/.claude.json` is a separate file Claude Code writes for itself (account, MCP local/user servers, per-project state) [V SET].
- Precedence, highest first [V SET]: 1 Managed, 2 Command line (`--settings`), 3 Project local, 4 Shared project, 5 User.
- List keys such as `permissions.allow` merge across files rather than override [V SET].
- Environment variables are not a level in the stack; each pair is decided separately (for example exported `ANTHROPIC_MODEL` beats the `model` key) [V SET].
- "Yes, and don't ask again" on a prompt writes an `allow` rule into `.claude/settings.local.json` [V SET].
- `/status` shows a `Setting sources` line [V SET].

Permission rules [V PERM]:

- Arrays `permissions.allow`, `permissions.ask`, `permissions.deny`.
- Evaluation order: deny, then ask, then allow. First match wins; specificity does not change the order. An allow rule cannot carve an exception out of a deny rule.
- Syntax `Tool` or `Tool(specifier)`. Examples: `Bash(npm run build)` (exact), `Bash(npm run *)` (prefix wildcard), `Read(./.env)`, `Read(./secrets/**)`, `Edit(/src/**/*.ts)`, `WebFetch(domain:example.com)`, `mcp__puppeteer__*`, `Agent(Explore)`.
- `:*` suffix is an equivalent trailing wildcard: `Bash(npm run test:*)` = `Bash(npm run test *)`. The `:*` form only works at the end of a pattern. The dialog now writes the space form.
- Path prefixes: `//path` absolute, `~/path` home, `/path` relative to the settings source, `path` or `./path` relative to the current directory.
- `Edit` rules apply to all built-in editing tools; use `Read(...)` deny rules to block Grep/Glob reads.

Permission modes [V PERM] [V CLI]:

| Mode | Meaning |
|---|---|
| `default` (UI label Manual; alias `manual`) | Prompts before most edits, shell commands, network requests |
| `acceptEdits` | Auto-accepts file edits and common filesystem commands (`mkdir`, `touch`, `mv`, `cp`) in working directories |
| `plan` | Explore and propose; file-tool edits blocked until a plan is approved |
| `auto` | No routine prompts; a background classifier checks actions |
| `dontAsk` | Auto-denies anything that would prompt (locked-down CI) |
| `bypassPermissions` | Skips prompts except actions no mode auto-approves; same as `--dangerously-skip-permissions` |

- Set the default with `defaultMode` in settings; override per session with `--permission-mode`; cycle with Shift+Tab [V PERM] [V PMODE].
- Lock down with `permissions.disableBypassPermissionsMode` and `permissions.disableAutoMode` [V PERM].

`additionalDirectories` [V PERM]: extend file access beyond the launch directory with `--add-dir <path>` at startup, `/add-dir` in session, or `permissions.additionalDirectories` in settings. Files there follow the same permission rules as the primary working directory.

## 3. Hooks

Where configured [V HOOKS]: `~/.claude/settings.json`, `.claude/settings.json`, `.claude/settings.local.json`, managed policy settings, plugin `hooks/hooks.json`, skill frontmatter, and subagent frontmatter (active while that subagent runs). `/hooks` views configurations [V CMDS].

Event names (full list from the docs table) [V HOOKS]: `SessionStart`, `Setup`, `UserPromptSubmit`, `UserPromptExpansion`, `PreSkillShellCommand`, `PreToolUse`, `PermissionRequest`, `PermissionDenied`, `PostToolUse`, `PostToolUseFailure`, `PostToolBatch`, `Notification`, `MessageDisplay`, `SubagentStart`, `SubagentStop`, `TaskCreated`, `TaskCompleted`, `Stop`, `StopFailure`, `Interrupt`, `TeammateIdle`, `InstructionsLoaded`, `ConfigChange`, `CwdChanged`, `DirectoryAdded`, `FileChanged`, `WorktreeCreate`, `WorktreeRemove`, `PreCompact`, `PostCompact`, `PreModelSwitch`, `PostModelSwitch`, `Elicitation`, `ElicitationResult`, `SessionEnd`.

Structure: `hooks` > event name > array of `{ "matcher": ..., "hooks": [ { "type": "command", "command": ... } ] }` [V HOOKS].

Handler types (five) [V HOOKS]: `command` (stdin JSON, exit codes and stdout), `http` (POST JSON to a URL), `mcp_tool`, `prompt` (single-turn LLM judgment), `agent` (subagent with Read/Grep/Glob; experimental).

Matcher syntax [V HOOKS]:

- Tool events (`PreToolUse`, `PostToolUse`, `PostToolUseFailure`, `PermissionRequest`, `PermissionDenied`) match the tool name: `Bash`, `Edit|Write` (also `Edit, Write`), `mcp__memory__.*`.
- Simple strings are exact; others are JavaScript regex tested anywhere in the value, so `Edit.*` also matches `NotebookEdit`; use `^Edit$` for whole-string.
- Other events match other fields, for example `SessionStart` on `startup`, `resume`, `clear`, `compact`, `fork`; `SubagentStop` on agent type; `PreCompact`/`Notification` on their own types.
- There is also an `if` field using permission-rule syntax, for example `Bash(rm *)` [V HOOKS].

Blocking [V HOOKS]:

- Exit 0 = success, JSON on stdout applies. Exit 2 = blocking error: on events that can block, the action stops (PreToolUse blocks the tool call, UserPromptSubmit rejects the prompt) and stderr is the message. Other non-zero codes = non-blocking error; action proceeds unless `"onFailure": "block"` is set.
- With exit 2, a PreToolUse call stays blocked even if JSON returns `"allow"`.
- JSON decision control:
  - PreToolUse: `hookSpecificOutput.permissionDecision` = `allow` | `deny` | `ask` | `defer`, plus `permissionDecisionReason`.
  - UserPromptSubmit, PostToolUse, PostToolUseFailure, PostToolBatch, Stop, SubagentStop, ConfigChange, PreCompact: top-level `"decision": "block"` with `reason`.
  - PermissionRequest: `hookSpecificOutput.decision.behavior` = allow/deny.
  - Universal: `continue: false` ends Claude's turn (does not by itself block a PreToolUse call), `stopReason`, `systemMessage`.

## 4. Subagents

- Files: Markdown with YAML frontmatter in `.claude/agents/` (project) or `~/.claude/agents/` (user); scanned recursively [V SUB].
- Priority when names collide: 1 managed settings, 2 `--agents` CLI JSON, 3 `.claude/agents/`, 4 `~/.claude/agents/`, 5 plugin `agents/` [V SUB].
- Frontmatter [V SUB]: required `name`, `description`. Optional `tools` (comma string or YAML list; omitted = inherit all), `disallowedTools`, `model` (`sonnet`, `opus`, `haiku`, `fable`, full ID, or `inherit`), `permissionMode`, `maxTurns`, `skills` (preload full content), `mcpServers`, `hooks`, `memory` (`user`/`project`/`local`), `background`, `omitClaudeMd`, `effort`, `isolation: worktree`, `color`, `initialPrompt`, `autoCompactWindow`, `experimental`.
- Plugin subagents ignore `hooks`, `mcpServers` and `permissionMode` [V SUB].
- Own context: "Each subagent runs in its own context window with a custom system prompt, specific tool access, and your permission rules." The Markdown body becomes the system prompt; subagents get that plus basic environment details, not the Claude Code system prompt [V SUB].
- Delegation: Claude uses each subagent's `description` to decide when to delegate; you can also ask for one by name. It appears as an Agent tool call. Descriptions like "Use proactively after code changes" are shown in examples [V SUB].
- Built-ins: `Explore` (read-only codebase search; quick / medium / very thorough), `Plan`, `general-purpose`. Explore and Plan start without CLAUDE.md [V SUB].
- Nesting: up to three layers below the main conversation [V SUB].
- `/agents` now only prints a reminder to ask Claude or edit the directories; it opened an interactive UI on v2.1.197 and earlier [V CMDS].
- Control with permissions: `"deny": ["Agent(Explore)"]` [V PERM].

## 5. Skills

- Locations [V SKILLS]: Enterprise (managed settings dir) `.claude/skills/<name>/SKILL.md`; Personal `~/.claude/skills/<name>/SKILL.md`; Project `.claude/skills/<name>/SKILL.md`; Nested `<subdir>/.claude/skills/...`; Plugin `<plugin>/skills/<name>/SKILL.md` (invoked as `/plugin-name:skill-name`).
- Name collisions: enterprise over personal over project; a skill wins over a same-name `.claude/commands/` file [V SKILLS].
- Follows the Agent Skills open standard (agentskills.io) [V SKILLS].
- Frontmatter [V SKILLS]: `name` (defaults to directory name), `description` (recommended; with `when_to_use` truncated at 1,536 chars in the listing), `when_to_use`, `argument-hint`, `arguments`, `disable-model-invocation`, `user-invocable`, `allowed-tools`, `disallowed-tools`, `model`, `effort`, `context: fork`, `agent`, `background`, `hooks`, `paths`, `shell`, `metadata`, `license`, `compatibility`.
- Loading (progressive disclosure): the skill listing (description) is in context; "a skill's body loads only when it's used", unlike CLAUDE.md. Claude invokes it when relevant, or you run `/skill-name` [V SKILLS]. `disable-model-invocation: true` = manual only; `user-invocable: false` = Claude only [V SKILLS].
- `/skills` lists skills and token counts [V CMDS].

## 6. Custom slash commands and built-in commands

- "Custom commands have been merged into skills." `.claude/commands/` files keep working, support the same frontmatter except `name` and `paths`, and Claude can now invoke them itself. To add supporting files, move `.claude/commands/deploy.md` to `.claude/skills/deploy/SKILL.md` [V SKILLS].
- Built-ins [V CMDS]:
  - `/init`: create CLAUDE.md.
  - `/memory`: edit CLAUDE.md files, toggle auto memory.
  - `/permissions`: manage allow/ask/deny rules by scope and working directories.
  - `/hooks`: view hook configurations.
  - `/agents`: reminder only (see section 4).
  - `/compact [instructions]`: summarize conversation to free context, optional focus.
  - `/clear [name]`: new conversation with empty context.
  - `/mcp`: manage MCP connections and OAuth.
  - `/plan`: enter plan mode or plan sidebar.
  - `/add-dir`, `/config`, `/context`, `/status`, `/doctor`, `/resume`, `/skills`.

## 7. MCP in Claude Code

Scopes [V MCP]:

| Scope | Loads in | Shared | Stored in |
|---|---|---|---|
| Local (default) | Current project | No | `~/.claude.json` under the project path |
| Project | Current project | Yes | `.mcp.json` in project root |
| User | All projects | No | `~/.claude.json` |

- Precedence for same server name: Local, Project, User, plugin-provided, claude.ai connectors. Whole entry from the winner; no field merge [V MCP].
- Note: MCP "local" scope is in `~/.claude.json`, not `.claude/settings.local.json` [V MCP].
- Project `.mcp.json` servers need approval in interactive sessions; reset with `claude mcp reset-project-choices` [V MCP].
- `.mcp.json` supports `${VAR}` and `${VAR:-default}` in `command`, `args`, `env`, `url`, `headers` [V MCP].
- Commands [V MCP]:
  - `claude mcp add --transport http <name> <url>`
  - `claude mcp add --transport sse <name> <url>` (SSE deprecated; prefer HTTP)
  - `claude mcp add --env KEY=value --transport stdio <name> -- <command> <args>` (`--` separates Claude options from the server command)
  - `--scope local|project|user`; also `claude mcp add-json`, `claude mcp list`, `claude mcp get <name>`
- Transports: stdio, HTTP (streamable HTTP; `"type": "http"`), SSE (deprecated), WebSocket (`"type": "ws"`) [V MCP].
- Tool names: `mcp__<server>__<tool>` [V PERM]. MCP tool search is on by default [V MCP].
- Headless: `--mcp-config <file>` and `--strict-mcp-config` [V CLI].

## 8. Plan mode

- Claude reads files, runs shell commands to explore, and writes a plan. File-tool edits are usually blocked until you approve; a shell command during planning can still change files [V PMODE].
- Enter: `claude --permission-mode plan`, Shift+Tab, or prefix one prompt with `/plan`. Make it the project default with `"defaultMode": "plan"` in `.claude/settings.json` [V PMODE].
- Approval options: "Yes, and use auto mode" (or "Yes, auto-accept edits" when auto mode is unavailable), "Yes, manually approve edits", "No, keep planning". Approving exits plan mode. Ctrl+G opens the plan in your editor [V PMODE].
- Commands outside the built-in read-only set prompt for approval in plan mode when auto mode is unavailable [V PMODE].

## 9. Headless / non-interactive and CI/CD

- `claude -p "<prompt>"` (`--print`) runs non-interactively; HEADLESS calls this "the Agent SDK via the CLI" [V HEADLESS].
- `--output-format`: `text` (default), `json` (result, session ID, metadata, `total_cost_usd`), `stream-json` (newline-delimited events; use with `--verbose`, optionally `--include-partial-messages`) [V HEADLESS] [V CLI].
- `--json-schema '<schema>'` with `--output-format json` puts validated output in `structured_output` [V HEADLESS].
- `--allowedTools "Read,Edit,Bash"` auto-approves tools. `--disallowedTools`: a bare name removes the tool from context; a scoped rule like `Bash(rm *)` denies matching calls [V HEADLESS] [V CLI].
- In a Manual-mode `-p` run, a call needing approval is denied unless something approves it (for example a `PermissionRequest` hook or `--permission-prompt-tool`) [V HEADLESS].
- `--max-turns N`: print mode only, no limit by default [V CLI]. `--max-budget-usd` caps spend [V CLI].
- `--permission-mode`: accepts `default`, `acceptEdits`, `plan`, `auto`, `dontAsk`, `bypassPermissions`, `manual`. `dontAsk` suits locked-down CI [V CLI] [V HEADLESS].
- Also: `--continue`/`-c`, `--resume`/`-r <id>`, `--fork-session`, `--append-system-prompt`, `--system-prompt`, `--setting-sources user,project`, `--agents <json|file>` [V CLI].
- `--bare` skips auto-discovery of hooks, skills, commands, subagents, MCP, auto memory and CLAUDE.md. It is recommended for scripted/SDK calls and "will become the default for `-p` in a future release" [V HEADLESS].
- Security: without `--bare`, `claude -p` runs the project's `.claude/settings.json` hooks and connects `.mcp.json` servers even in an untrusted folder, with no trust dialog [V HEADLESS].
- GitHub Actions: `anthropics/claude-code-action@v1`, built on the Agent SDK [V GHA].
  - Quick setup: `/install-github-app`.
  - Secrets: `ANTHROPIC_API_KEY` or `CLAUDE_CODE_OAUTH_TOKEN`; inputs `anthropic_api_key` / `claude_code_oauth_token`; OIDC workload identity federation also supported.
  - Modes: interactive (no `prompt` input; responds to `@claude`) vs automation (`prompt` input).
  - CLI flags go through `claude_args` (for example `--allowedTools ...`).
  - Workflow needs `id-token: write`. Bedrock and other clouds have a separate page.
  - GitLab CI/CD has its own page.

## 10. Claude Agent SDK

- Rename: Claude Code SDK became Claude Agent SDK [V SDKMIG].
  - TypeScript `@anthropic-ai/claude-code` became `@anthropic-ai/claude-agent-sdk`.
  - Python `claude-code-sdk` / `claude_code_sdk` became `claude-agent-sdk` / `claude_agent_sdk`.
  - Python `ClaudeCodeOptions` became `ClaudeAgentOptions`.
- What changed by default (SDK v0.1.0) [V SDKMIG]:
  - System prompt: no longer Claude Code's by default; uses a minimal system prompt. Restore it with `system_prompt={"type": "preset", "preset": "claude_code"}` (TS `systemPrompt: { type: "preset", preset: "claude_code" }`), optionally with `append`.
  - Settings sources: briefly defaulted to none in v0.1.0, then reverted. Omitting `settingSources` now loads user, project and local settings (settings files, CLAUDE.md, custom commands), matching the CLI. For isolation (CI/CD, multi-tenant) pass `setting_sources=[]` (Python SDK 0.1.59 and earlier treated `[]` as omitted).
- The SDK "runs the Claude Code binary" and gives the same tools, agent loop and context management [V SDKO].
- Third parties may not offer claude.ai login or rate limits; use API key auth [V SDKO].
- `query()` vs `ClaudeSDKClient` (Python) [V SDKPY]:
  - `query()`: new session by default, single exchange, connection managed automatically, no interrupts, continue manually via `continue_conversation`/`resume`. For one-off tasks.
  - `ClaudeSDKClient`: reuses the same session, multiple exchanges, manual connection control, supports interrupts, continues automatically. For chat UIs or when the next action depends on Claude's reply.
  - Both support hooks, custom tools and streaming input.
- `ClaudeAgentOptions` main fields (Python names; defaults in parentheses) [V SDKPY]: `system_prompt` (None), `tools`, `allowed_tools` ([]), `disallowed_tools` ([]), `permission_mode` (None), `can_use_tool` callback, `mcp_servers` ({}), `strict_mcp_config`, `hooks` (dict of HookEvent to list of HookMatcher), `agents` (dict of name to AgentDefinition), `setting_sources` (None = all sources), `skills`, `max_turns` (None), `max_budget_usd`, `cwd`, `add_dirs`, `env`, `model`, `fallback_model`, `output_format` (json_schema), `resume`, `continue_conversation`, `fork_session`, `session_id`, `include_partial_messages`, `plugins`, `sandbox`, `thinking`, `effort`.
- `AgentDefinition` [V SDKPY]: `description` and `prompt` required; optional `tools`, `disallowedTools`, `model`, `skills`, `memory`, `mcpServers`, `initialPrompt`, `maxTurns`, `background`, `effort`, `permissionMode`.
- Custom tools via an in-process MCP server [V SDKPY] [V SDKMIG]:
  - Python: `@tool(name, description, input_schema, annotations=None)` decorator on an async function; `create_sdk_mcp_server(name, version="1.0.0", tools=[...])` returns `McpSdkServerConfig`. Pass it in `mcp_servers` and allow tools as `mcp__<server>__<tool>` (example `allowed_tools=["mcp__calc__add", "mcp__calc__multiply"]`).
  - TypeScript: `tool` and `createSdkMcpServer` exported from `@anthropic-ai/claude-agent-sdk`.
- Sessions [V SDKSESS]:
  - Read `session_id` from the result message (`ResultMessage` / `SDKResultMessage`). TS also has it on the init `SystemMessage`; in Python it is inside `SystemMessage.data`.
  - Resume with `resume=<id>`, continue the latest with `continue_conversation=True` (TS `continue: true`), or fork with `fork_session`.
  - Resume after `error_max_turns` / `error_max_budget_usd` with a higher limit.
  - The TS V2 `createSession()` preview API was removed in 0.3.142.
- Other languages: run `claude -p --output-format json` as a subprocess [V SDKO].

## 11. Claude Code and Agent SDK on Amazon Bedrock; AgentCore

Claude Code on Bedrock [V BEDROCK]:

- Interactive: pick "3rd-party platform" then "Amazon Bedrock" at login, or run `/setup-bedrock` (writes to `~/.claude/settings.json`).
- Manual: `export CLAUDE_CODE_USE_BEDROCK=1` and optionally `export AWS_REGION=us-east-1`.
  - Region resolution order: `AWS_REGION`, `AWS_DEFAULT_REGION`, profile `region`, then `us-east-1`.
- Credentials: standard AWS chain (`AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY`/`AWS_SESSION_TOKEN`, `AWS_PROFILE`), or a Bedrock API key in `AWS_BEARER_TOKEN_BEDROCK`. `awsAuthRefresh` setting (for example `"aws sso login --profile myprofile"`) runs when credentials expire.
- Models:
  - `ANTHROPIC_MODEL` (for example `us.anthropic.claude-sonnet-4-6` or an application inference profile ARN).
  - Pin families with `ANTHROPIC_DEFAULT_OPUS_MODEL`, `ANTHROPIC_DEFAULT_SONNET_MODEL`, `ANTHROPIC_DEFAULT_HAIKU_MODEL`.
  - `ANTHROPIC_SMALL_FAST_MODEL` is deprecated; `ANTHROPIC_SMALL_FAST_MODEL_AWS_REGION` overrides the small model's region.
  - `ANTHROPIC_BEDROCK_BASE_URL` for gateways.
- IAM: `bedrock:InvokeModel`, `bedrock:InvokeModelWithResponseStream`, `bedrock:ListInferenceProfiles`, `bedrock:GetInferenceProfile`.
- Mantle: a Bedrock endpoint serving the native Anthropic API shape. Enable with `CLAUDE_CODE_USE_MANTLE=1`; IAM actions `bedrock-mantle:CreateInference` and `bedrock-mantle:CountTokens`.
- [U] I did not fetch the Agent SDK's own Bedrock page. The SDK drives the Claude Code binary [V SDKO] and accepts an `env` option [V SDKPY], so the same env vars should apply; not confirmed on an SDK page.

Agent SDK on AgentCore Runtime, as documented by AWS:

- AWS AgentCore developer guide has a "Claude Agent SDK" page under supported frameworks for observability/evaluations [V https://docs.aws.amazon.com/en_en/bedrock-agentcore/latest/devguide/supported-frameworks-claude-agent-sdk.md].
  - Instrument with `openinference-instrumentation-claude-agent-sdk>=0.1.3`; on AgentCore Runtime with ADOT, adding the dependency is enough.
  - The SDK emits only AGENT and TOOL spans.
- AWS ML blog "Extend Claude Code to remote sessions on Amazon Bedrock AgentCore with security controls" [V https://aws.amazon.com/blogs/machine-learning/extend-claude-code-to-remote-sessions-on-amazon-bedrock-agentcore-with-security-controls/]:
  - Sample `sample-remote-coding-agent`. Each task runs in its own AgentCore Runtime session (microVM), from an ECR image carrying the Claude Code CLI and the Claude Agent SDK.
  - Uses AgentCore Identity for GitHub tokens and AgentCore Memory for lessons.
  - Calls Bedrock through private endpoints.
  - Opens draft PRs; never merges.
- AWS ML blog on BGL "built an AI agent using Claude Agent SDK hosted on Amazon Bedrock AgentCore" [V-search https://aws.amazon.com/blogs/machine-learning/democratizing-business-intelligence-bgls-journey-with-claude-agent-sdk-and-amazon-bedrock-agentcore/].
- AWS Builder Center articles "Deploying Claude Agent SDK on Amazon Bedrock AgentCore Runtime" (community, not official docs) [V-search https://builder.aws.com/content/30O5JJPjEeCugL5MAfSM9TTcd9p/deploying-claude-agent-sdk-on-amazon-bedrock-agentcore-runtime].
- Answer: yes. AWS documents the Agent SDK as a supported framework on AgentCore (observability/evaluations page) and shows it running on AgentCore Runtime in an official AWS blog sample. [U] I did not find a dedicated AWS "deploy Claude Agent SDK to Runtime" how-to page in the devguide; I searched once and found only the framework/evaluations page.

## 12. Claude Managed Agents

[V CMA] Claude Managed Agents (beta, header `managed-agents-2026-04-01`) is Anthropic's pre-built, configurable agent harness that runs in managed infrastructure, for long-running and asynchronous work.

- Instead of writing your own agent loop, tool execution and runtime, you configure it through the Claude API (SDKs, the `ant` CLI, or REST).
- Four concepts:
  - Agent: model, system prompt, tools, MCP servers, skills.
  - Environment: an Anthropic-managed cloud sandbox or a self-hosted sandbox.
  - Session: a running instance.
  - Events: messages exchanged.
- It has built-in prompt caching and compaction.
- It is not ZDR-eligible (except self-hosted under Legacy ZDR).
- Platforms: Claude API, Amazon Bedrock, Claude Platform on AWS, and Google Cloud (Anthropic managed), all beta.
- The Agent SDK overview positions it as "Have Anthropic host the agent", versus the Agent SDK, which runs in a process you operate [V SDKO].
- On Amazon Bedrock it appears in the console under Agent solutions. A tutorial runs sessions whose tools run on your own AgentCore Runtime [V https://docs.aws.amazon.com/bedrock/latest/userguide/claude-managed-agents-bedrock-first-agent.md].
  - Endpoint: `https://bedrock.<region>.amazonaws.com/anthropic/v1`, SigV4-signed.
  - Caller policy: `ClaudeManagedAgentsCaller`.
  - Tool set: `agent_toolset_20260401`.
  - `environment_id` = the Runtime ARN.
  - Execution role tagged `ManagedAgentsExecutionRole=enabled`.

## Method notes

- All code.claude.com pages fetched as `.md` from the index at https://code.claude.com/docs/llms.txt; long pages were saved locally and searched with Select-String.
- Model names in current docs (for example `fable`, `claude-opus-5-5`, `claude-sonnet-5`) are as shown on the pages. Exam items may use older model names.
