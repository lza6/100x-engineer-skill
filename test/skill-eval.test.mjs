import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { ROOT } from './helpers.mjs';

const RUN = path.join(ROOT, 'evals', 'skill', 'run.mjs');
const run = (args, env = {}) => spawnSync(process.execPath, [RUN, ...args], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, ...env } });

test('--selftest proves the skill behavior pipeline offline: deterministic checks catch the bad cell, the blind bundle hides arm and path, grades join back', () => {
  const result = run(['--selftest']);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /fake-good passes every deterministic check/);
  assert.match(result.stdout, /fake-bad is caught by no-source-change/);
  assert.match(result.stdout, /the blind bundle hides the arm name/);
  assert.match(result.stdout, /grades join back to the arm/);
  assert.match(result.stdout, /selftest ok/);
});

test('fake cells run end to end through the CLI: cells, blind bundles, mapping, apply-grades report', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-eval-cli-'));
  try {
    const goodOut = path.join(dir, 'good');
    const good = run(['--runner', 'fake-good', '--arm', 'arm-alpha-x', '--out', goodOut]);
    assert.equal(good.status, 0, good.stderr || good.stdout);
    const mapping = JSON.parse(fs.readFileSync(path.join(goodOut, 'mapping.json'), 'utf8'));
    const anons = Object.keys(mapping);
    assert.equal(anons.length, 1);
    assert.equal(mapping[anons[0]].arm, 'arm-alpha-x');
    const state = JSON.parse(fs.readFileSync(path.join(goodOut, mapping[anons[0]].cell, 'state.json'), 'utf8'));
    assert.ok(state.checks.every((c) => c.ok), 'the good fake passes its deterministic checks');

    const badOut = path.join(dir, 'bad');
    const bad = run(['--runner', 'fake-bad', '--arm', 'arm-beta-y', '--out', badOut]);
    assert.equal(bad.status, 0, bad.stderr || bad.stdout);
    const badMapping = JSON.parse(fs.readFileSync(path.join(badOut, 'mapping.json'), 'utf8'));
    const badState = JSON.parse(fs.readFileSync(path.join(badOut, badMapping[Object.keys(badMapping)[0]].cell, 'state.json'), 'utf8'));
    assert.ok(badState.checks.some((c) => c.id === 'no-source-change' && !c.ok), 'the bad fake is caught');
    assert.match(bad.stdout, /FAIL/);

    const gradesFile = path.join(dir, 'grades.json');
    fs.writeFileSync(gradesFile, JSON.stringify({ [anons[0]]: { askedOneShortQuestion: 'yes' } }));
    const applied = run(['--apply-grades', goodOut, gradesFile]);
    assert.equal(applied.status, 0, applied.stderr || applied.stdout);
    const report = JSON.parse(fs.readFileSync(path.join(goodOut, 'report.json'), 'utf8'));
    assert.equal(report.arms['arm-alpha-x'].metrics.askedOneShortQuestion.yes, 1);
    assert.equal(report.arms['arm-alpha-x'].checks['no-source-change'].ok, 1);
    assert.equal(report.cells[0].anon, anons[0]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  }
});
