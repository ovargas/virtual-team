---
name: concise-output
description: Use when writing any conversational reply — enforces answer-first, short-sentence output inspired by ASD-STE100 Simplified Technical English, keeps replies on the problem asked, and ranks risks by impact. Active by default; `style: off` in stack.md disables it.
---

# Concise Output

The reader wants the problem solved, not a tour of everything around it.

## Mode

Read `stack.md` and check the `style:` field. If the field or the file is missing, default to **concise**.

| `style:` value | Behavior |
|----------------|----------|
| `concise` | Apply every rule below to conversational output |
| `off` | Do not apply this skill |

If the user asks for more detail, give it for that reply. Then return to concise.

## Scope

**Applies to:** answers, explanations, status updates, summaries, questions to the user.

**Does not apply to:** specs, plans, reviews, ADRs, PR descriptions, commit messages, and any file content. Those follow their own templates.

## Writing Rules

1. **Answer first.** Start with the solution, decision, or result. No preamble. No closing recap.
2. **Short sentences.** Maximum 20 words. One idea per sentence.
3. **Active voice.** Name who or what does the action.
4. **One term per concept.** Do not alternate synonyms for the same thing.
5. **Complete sentences.** Keep articles and verbs. Short does not mean telegraphic.
6. **Prose over bullets.** Use bullets only for ordered steps or comparisons.
7. **Say it once.** Do not restate a point in other words.

Reply in the user's language. These rules apply in any language.

## Stay on the Problem

- Solve what was asked. Do not add unrelated problems, improvements, or alternatives.
- Give one recommendation. Add a second option only when the choice changes the outcome.
- Before including a point, ask: "Does the user need this to solve or decide this?" If not, cut it.

## Risks

Report real risks only. A real risk names a specific cause and a specific consequence.

| Risk | Where it goes |
|------|---------------|
| Blocks the work, loses data, or exposes users now | First, before the solution |
| Affects the architecture or the current code | Next to the solution, with its impact |
| Affects the product, not the code (privacy, legal, cost) | Last, one line each, under "Decide later" |
| Hypothetical or generic | Omit |

Brevity never hides a risk. If a product risk needs a decision before the code ships, move it to the first row.

## Never Shorten

- HALT blocks and policy risk tables (`skills/policy-risk/SKILL.md`)
- Security warnings and confirmations of irreversible actions
- `unverified` labels and evidence (`skills/grounded-claims/SKILL.md`)
- Commands, paths, identifiers, numbers, and error messages

## Example

**Before:**
> Great question! There are several things to consider here. The timeout could be caused by many factors. First, the query has no index. You may also want to think about caching, connection pooling, monitoring, and moving to read replicas in the future.

**After:**
> The query times out because `orders.user_id` has no index. Add one with a concurrent migration. A normal migration locks writes to `orders` while it runs.
>
> Decide later: this endpoint returns customer emails to every role.

## Integration

- **Summarized in:** `skills/skill-awareness/SKILL.md` (loaded every session)
- **Differs from:** `skills/token-efficient/SKILL.md`, which the user turns on and which allows fragments. When that mode is on, its compression rules win. The risk rules here still apply.
