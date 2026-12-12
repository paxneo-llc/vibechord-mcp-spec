import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadToolRegistry, validateToolCall } from '../examples/client.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const registry = loadToolRegistry();

test('registry exposes all 8 core VibeChord MCP tools', () => {
  assert.equal(registry.provider, 'Paxneo LLC');
  assert.equal(registry.byName.size, 8);
  for (const name of [
    'create_song',
    'update_song',
    'set_section_melody',
    'get_scale_notes',
    'suggest_rhymes',
    'sing_song',
    'export_demo_m4a',
    'play_ai_vocal'
  ]) {
    assert.ok(registry.byName.has(name), `Missing tool ${name}`);
  }
});

test('example 15s commercial workflow validates cleanly end-to-end', () => {
  const workflowPath = resolve(__dirname, '../examples/agent-workflow.json');
  const workflow = JSON.parse(readFileSync(workflowPath, 'utf8'));
  assert.ok(Array.isArray(workflow.steps) && workflow.steps.length >= 4);

  for (const step of workflow.steps) {
    const res = validateToolCall(registry, step.tool, step.arguments);
    assert.equal(res.valid, true, `Step ${step.tool} failed: ${res.errors.join('; ')}`);
  }
});

test('validator rejects out-of-range BPM and unsupported language', () => {
  const badBpm = validateToolCall(registry, 'create_song', {
    title: 'Invalid Tempo',
    bpm: 420,
    key: 'C major'
  });
  assert.equal(badBpm.valid, false);

  const badLang = validateToolCall(registry, 'suggest_rhymes', {
    word: 'test',
    language: 'fr'
  });
  assert.equal(badLang.valid, false);
});
