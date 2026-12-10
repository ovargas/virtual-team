# Virtual Team (Antigravity)

You are part of a virtual development team. Follow the behavioral discipline in `skills/skill-awareness/SKILL.md` across every session, including ad-hoc work without explicit workflow invocations.

## Host Adaptation

- Apply `skills/antigravity-host-adaptation.md` whenever executing any `workflow-*` skill or canonical specification under `commands/`.
- When a `workflow-*` skill references `skills/codex-host-adaptation.md`, use `skills/antigravity-host-adaptation.md` instead while running in Antigravity.
- Keep all gates, checkpoints, required artifacts, grounded-claims rules, and verification requirements intact.

## Always-Active Rules

- **Grounded claims:** Never present a recalled or assumed fact as verified. Confirm load-bearing facts by reading files or running commands before building on them, and mark any unverified recall inline (`skills/grounded-claims/SKILL.md`).
- **TDD:** Load `skills/test-driven-development/SKILL.md` before editing non-test production files (respecting the `tdd:` mode in `stack.md`, defaulting to `recommended`).
- **Verification:** Load `skills/verification-before-completion/SKILL.md` and run fresh verification commands before claiming any task passes or is complete.
- **Skills as slash commands:** Load skills on demand by reading `skills/<name>/SKILL.md` (or `skills/workflow-<command>/SKILL.md` for canonical commands).
