import { describe, expect, it } from 'vitest';
import { execFileSync } from 'child_process';
import { existsSync, readFileSync, statSync } from 'fs';
import { join } from 'path';

const ROOT = join(import.meta.dirname, '..');
const MANIFEST = join(ROOT, '.antigravity-plugin', 'plugin.json');
const HOOKS_JSON = join(ROOT, 'hooks.json');
const RULES_AGENTS = join(ROOT, 'rules', 'AGENTS.md');
const HOST_ADAPTATION = join(ROOT, 'skills', 'antigravity-host-adaptation.md');
const SESSION_START_HOOK = join(ROOT, 'hooks', 'session-start');

const ALLOWED_MANIFEST_KEYS = new Set([
  'name',
  'displayName',
  'description',
  'logo',
  'suggestedPrompts',
  'version',
  'author',
  'homepage',
  'repository',
  'disabled',
]);

describe('Antigravity plugin manifest', () => {
  it('exists with only supported manifest fields', () => {
    expect(existsSync(MANIFEST)).toBe(true);
    const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));

    expect(manifest.name).toBe('virtual-team');
    expect(manifest.displayName).toBe('Virtual Team');
    expect(manifest.description).toBeTruthy();
    expect(manifest.version).toMatch(/^\d+\.\d+\.\d+/);
    expect(Array.isArray(manifest.suggestedPrompts)).toBe(true);
    expect(manifest.suggestedPrompts.length).toBeGreaterThan(0);
    expect(manifest.suggestedPrompts.length).toBeLessThanOrEqual(3);

    for (const key of Object.keys(manifest)) {
      expect(ALLOWED_MANIFEST_KEYS.has(key), `Unexpected manifest field "${key}"`).toBe(true);
    }
  });
});

describe('Antigravity root hooks.json', () => {
  it('exists at plugin root with valid SessionStart command hook', () => {
    expect(existsSync(HOOKS_JSON)).toBe(true);
    const hooks = JSON.parse(readFileSync(HOOKS_JSON, 'utf8'));

    const entries = Object.values(hooks) as Array<Record<string, unknown>>;
    expect(entries.length).toBeGreaterThan(0);

    const sessionStart = entries.flatMap(entry =>
      Array.isArray(entry.SessionStart) ? entry.SessionStart : []
    ) as Array<{ type?: string; command?: string }>;

    expect(sessionStart.length).toBeGreaterThan(0);
    expect(sessionStart[0].type).toBe('command');
    expect(sessionStart[0].command).toContain('hooks/run-hook.cmd');
    expect(existsSync(join(ROOT, 'hooks', 'run-hook.cmd'))).toBe(true);
  });
});

describe('Antigravity plugin rules and host adaptation', () => {
  it('rules/AGENTS.md exists, is plain markdown under 24 KB, and wires adaptation', () => {
    expect(existsSync(RULES_AGENTS)).toBe(true);
    const size = statSync(RULES_AGENTS).size;
    expect(size).toBeGreaterThan(0);
    expect(size).toBeLessThanOrEqual(24_000);

    const content = readFileSync(RULES_AGENTS, 'utf8');
    expect(content.startsWith('---')).toBe(false);
    expect(content).toContain('skills/skill-awareness/SKILL.md');
    expect(content).toContain('skills/antigravity-host-adaptation.md');
  });

  it('skills/antigravity-host-adaptation.md maps Antigravity tools and orchestration', () => {
    expect(existsSync(HOST_ADAPTATION)).toBe(true);
    const content = readFileSync(HOST_ADAPTATION, 'utf8');

    for (const symbol of [
      'read_file',
      'write_file',
      'edit_file',
      'run_command',
      'ask_question',
      'update_steps',
      'invoke_subagent',
      'define_subagent',
      'run_workflow',
    ]) {
      expect(content).toContain(symbol);
    }
  });
});

describe('Antigravity session-start hook output', () => {
  it('emits protojson injectSteps when PLUGIN_ROOT is set', () => {
    const cleanEnv = { ...process.env, PLUGIN_ROOT: ROOT };
    delete cleanEnv.CLAUDE_PLUGIN_ROOT;
    delete cleanEnv.CURSOR_PLUGIN_ROOT;
    delete cleanEnv.COPILOT_CLI;

    const stdout = execFileSync('bash', [SESSION_START_HOOK], {
      cwd: ROOT,
      env: cleanEnv,
      encoding: 'utf8',
    });

    const parsed = JSON.parse(stdout);
    expect(Array.isArray(parsed.injectSteps)).toBe(true);
    expect(parsed.injectSteps[0]?.systemMessage?.systemMessage).toContain('Skill Awareness');
    expect(parsed.injectSteps[0]?.systemMessage?.systemMessage).toContain(
      'skills/antigravity-host-adaptation.md'
    );
  });

  it('preserves Claude Code hookSpecificOutput when CLAUDE_PLUGIN_ROOT is set', () => {
    const claudeEnv = { ...process.env, CLAUDE_PLUGIN_ROOT: ROOT };
    delete claudeEnv.CURSOR_PLUGIN_ROOT;
    delete claudeEnv.COPILOT_CLI;

    const stdout = execFileSync('bash', [SESSION_START_HOOK], {
      cwd: ROOT,
      env: claudeEnv,
      encoding: 'utf8',
    });

    const parsed = JSON.parse(stdout);
    expect(parsed.hookSpecificOutput?.hookEventName).toBe('SessionStart');
    expect(parsed.hookSpecificOutput?.additionalContext).toContain('Skill Awareness');
  });
});
