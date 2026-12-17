// A connector rule for a folder covers the folder and every folder below it, the longest rule winning.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'td-mcprules-'));
const { ruleFor } = await import('./mcp.ts');

// path.resolve and path.join, so the same folders hold with a drive letter and backslashes (Windows)
const home = path.resolve('/home/ann');
const code = { folder: '~/code', servers: ['github'] };
const app = { folder: path.join(home, 'code', 'app'), servers: ['db'] };
const rules = [code, app];

test('a rule covers its folder and the folders below it', () => {
  assert.equal(ruleFor(path.join(home, 'code'), rules, home), code);
  assert.equal(ruleFor(path.join(home, 'code', 'other'), rules, home), code);
  assert.equal(ruleFor(path.join(home, 'code', 'other', 'deep'), rules, home), code);
});

test('the longest matching folder wins', () => {
  assert.equal(ruleFor(path.join(home, 'code', 'app'), rules, home), app);
  assert.equal(ruleFor(path.join(home, 'code', 'app', 'src'), rules, home), app);
});

test('a folder whose name only starts like the rule\'s, or lies outside it, has no rule', () => {
  assert.equal(ruleFor(path.join(home, 'codebase'), rules, home), null);
  assert.equal(ruleFor(path.join(home, 'other'), rules, home), null);
  assert.equal(ruleFor(home, rules, home), null);
});