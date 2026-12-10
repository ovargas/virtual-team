# Antigravity host adaptation

The files under `commands/` are the canonical Virtual Team workflow specifications. They use Claude Code command and tool names because Claude Code slash commands remain a supported installation surface. When running Virtual Team in Google Antigravity (`agy` CLI, Antigravity IDE, or Antigravity 2.0), translate only the host mechanics described below.

## Invocation

- Antigravity exposes `skills/<name>/SKILL.md` as first-class slash commands and auto-discovered skills.
- Treat a Claude `virtual-team:<name>` slash-command invocation as the corresponding `skills/workflow-<name>/SKILL.md` skill with the same arguments.
- When a `workflow-<name>` skill instructs reading `skills/codex-host-adaptation.md`, read `skills/antigravity-host-adaptation.md` instead while running in Antigravity.
- When one workflow invokes another, read and execute `commands/<name>.md` inline unless independent delegation materially helps.
- Preserve flags such as `--deep`, `--auto`, `--sdd`, `--from`, `--to`, `--fix`, `--quick`, and `--level` as workflow inputs rather than shell flags.

## Tools

| Canonical reference | Antigravity equivalent | Notes |
|---------------------|------------------------|-------|
| `Read` | `read_file` | Use `StartLine`/`EndLine` for targeted reads |
| `Write` | `write_file` | Set `Overwrite: true` only when replacing an existing file |
| `Edit` | `edit_file` | Exact `Target`/`Replacement` (or `Edits` batch) |
| `Bash` | `run_command` | Use `WaitMsBeforeAsync` / `NotificationTimeoutSeconds`; never poll with shell `sleep` |
| `Grep` | `run_command` (`grep -rn`) | Prefer standard `grep` when sandbox restricts external search binaries |
| `Glob` | `run_command` (`find` / `ls`) | Locate files before reading |
| `TodoWrite` | `update_steps` | Send the full ordered step list (3-12 steps) |
| `AskUserQuestion` | `ask_question` | Use `ask_question` for multi-choice prompts; plain text for simple yes/no questions |
| `WebSearch` | `search_web` | Cite observed URLs and facts |
| `WebFetch` | No built-in equivalent | Report the gap unless an MCP server provides web fetching |
| `Skill` tool | `read_file` on `skills/<name>/SKILL.md` | Load `references/` files only on demand |
| `EnterPlanMode` / `ExitPlanMode` | Explicit planning phase | Do not edit production files until the plan gate is approved |

## Worktrees

- Antigravity has no `EnterWorktree` or `ExitWorktree` tool.
- Create worktrees with `git worktree add .claude/worktrees/<dir> -b <branch> origin/<default-branch>` (after `git fetch origin`), or omit `-b` and the base ref when `<branch>` already exists.
- Because the active session stays in the main workspace, pass explicit paths to `read_file`/`edit_file`/`write_file` and use `git -C <worktree>` (or `cd <worktree> && ...`) in `run_command`.
- Remove worktrees with `git worktree remove .claude/worktrees/<dir>`.

## Specialized agents (`agents/*.md`)

- Files under `agents/` are written in Claude Code's agent format (`model: sonnet|opus`, `tools: [Read, Grep, Glob]`), so Antigravity's native plugin loader skips them at startup.
- When a workflow requests a named agent from `agents/<role>.md`, read that file with `read_file` and treat it as a role specification:
  - **Single delegation:** Use `define_subagent` (or `invoke_subagent` with `TypeName: "self"` or `"research"`). Set `EnableWriteTools: false` (or `TypeName: "research"`) for read-only review/locator/analyzer roles, and `EnableWriteTools: true` only for implementation roles.
  - **Model tier mapping:** Map `opus` to `pro`, `sonnet` to `inherit` (or `flash`), and `haiku` to `flash_lite`.
  - **Fallback:** If delegation is restricted or unnecessary, execute the role inline while keeping the same read-only or write constraints.

## Parallel work and SDD

- **Fan-out / parallel review or design:** When a workflow dispatches multiple independent agents concurrently (for example `review` + `validate` in `commands/flow.md`, or the 3 `software-architect` passes in `commands/plan.md`), launch parallel `invoke_subagent` calls or orchestrate them with `run_workflow`.
- **Subagent-Driven Development (`--sdd`):** Use `run_workflow` (`parallel()`, `pipeline()`, `phase()`, `agent()`) or parallel `invoke_subagent` calls per wave, following `skills/subagent-driven-development/SKILL.md`.
- **Workspace isolation for parallel edits:** When dispatching parallel agents that modify files, use `Workspace: "share"` or `"branch"` (or `workspace="share"`/`"branch"` in `run_workflow`) and land/collect changes before the subagent or workflow exits, since isolated workspaces are ephemeral. Never have two agents edit the same file in the same wave.
- **Swarm:** Use the `swarm` tool only when the user explicitly activates swarm mode; never start a swarm unprompted.

## Hooks, rules, and completion

- Antigravity loads `rules/AGENTS.md` (always-on plugin rules) and `hooks.json` at the plugin root (`SessionStart`).
- Because Antigravity `PreToolUse`/`PostToolUse` hooks use a different contract than Claude Code's `hooks/hooks.json`, TDD, grounded-claims, and verification discipline are reinforced through `rules/AGENTS.md` and `skills/skill-awareness/SKILL.md`.
- Before claiming completion, run fresh verification commands via `run_command` and report observed results (`skills/verification-before-completion/SKILL.md`). Use `gh` via `run_command` for pull requests when available.
