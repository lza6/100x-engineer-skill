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

test('--triggers fake cells prove the trigger pipeline offline: trigger-good scores 1, trigger-bad scores 0 with misses and false triggers', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-eval-triggers-'));
  try {
    const goodOut = path.join(dir, 'good');
    const good = run(['--triggers', '--runner', 'trigger-good', '--out', goodOut]);
    assert.equal(good.status, 0, good.stderr || good.stdout);
    const goodReport = JSON.parse(fs.readFileSync(path.join(goodOut, 'trigger-report.json'), 'utf8'));
    assert.equal(goodReport.accuracy, 1);
    assert.equal(goodReport.miss, 0);
    assert.equal(goodReport['false-trigger'], 0);
    assert.ok(goodReport.total === goodReport['hit'] + goodReport['correct-hold'], 'every scenario is hit or correct-hold');
    assert.ok(goodReport.cells.every((cell) => Array.isArray(cell.calls)), 'each cell records the Skill calls it saw');

    const badOut = path.join(dir, 'bad');
    const bad = run(['--triggers', '--runner', 'trigger-bad', '--out', badOut]);
    assert.equal(bad.status, 0, bad.stderr || bad.stdout);
    const badReport = JSON.parse(fs.readFileSync(path.join(badOut, 'trigger-report.json'), 'utf8'));
    assert.equal(badReport.accuracy, 0);
    assert.ok(badReport.miss > 0, 'should-trigger scenarios are missed');
    assert.ok(badReport['false-trigger'] > 0, 'should-not-trigger scenarios are false triggers');
    assert.match(bad.stdout, /FAIL/);

    const one = run(['--triggers', '--runner', 'trigger-good', '--out', path.join(dir, 'one'), '--scenario', 'cook-let-it-cook']);
    assert.equal(one.status, 0, one.stderr || one.stdout);
    const oneReport = JSON.parse(fs.readFileSync(path.join(dir, 'one', 'trigger-report.json'), 'utf8'));
    assert.equal(oneReport.total, 1);
    assert.equal(oneReport.cells[0].outcome, 'hit');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  }
});

test('--selftest also proves the trigger set offline: scenario validation, quote audit, fake triggers', () => {
  const result = run(['--selftest']);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /trigger scenarios validate \(34 scenarios\)/);
  assert.match(result.stdout, /trigger set has both kinds \(20 should-trigger, 14 should-not-trigger\)/);
  assert.match(result.stdout, /no trigger prompt quotes two skills at once/);
  assert.match(result.stdout, /trigger-good fakes score every trigger scenario right/);
  assert.match(result.stdout, /trigger-bad fakes are caught/);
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
