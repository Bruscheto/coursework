import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import express from 'express';
import { engine } from 'express-handlebars';
import { teamRoutes } from '../teams.mjs';
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { api } from '../api.mjs';
import { User, Team, Task, Contribution, connectDB } from '../db.mjs';
import { demoTaskIds, demoTeamId, demoUserId } from '../demo.mjs';

let mongo;
let folder;
let server;
let base;
let databaseUrl;

before(async () => {
  folder = await mkdtemp(join(tmpdir(), 'receipts-test-'));
  mongo = spawn('mongod', ['--dbpath', folder, '--bind_ip', '127.0.0.1', '--port', '0'], { stdio: ['ignore', 'pipe', 'pipe'] });
  databaseUrl = await new Promise((resolve, reject) => {
    let output = '';
    const timer = setTimeout(() => reject(new Error("Test MongoDB did not start in time")), 15000);
    mongo.on('error', err => { clearTimeout(timer); reject(err); });
    mongo.on('exit', () => { clearTimeout(timer); reject(new Error("Test MongoDB stopped too soon")); });
    mongo.stdout.on('data', chunk => {
      output += chunk.toString();
      for (const line of output.split('\n')) {
        try {
          const entry = JSON.parse(line);
          if (entry.msg === 'Waiting for connections') {
            clearTimeout(timer);
            resolve(`mongodb://127.0.0.1:${entry.attr.port}/receipts_test`);
          }
        } catch { /* MongoDB may send a partial log line. */ }
      }
    });
  });
  process.env.DSN = databaseUrl;
  execFileSync(process.execPath, ['seed.mjs'], { env: { ...process.env, DSN: databaseUrl } });
  await connectDB();
  const app = express();
  app.use('/api', api);
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
  await mongoose.disconnect();
  if (mongo && mongo.exitCode === null) {
    const stopped = once(mongo, 'exit');
    mongo.kill('SIGTERM');
    await stopped;
  }
  if (folder) await rm(folder, { recursive: true, force: true });
});

function update(id, status) {
  return fetch(`${base}/tasks/${id}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
}

test('board lists the three demo tasks without user details', async () => {
  const response = await fetch(`${base}/demo`);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.tasks.length, 3);
  assert.equal(data.team.name, 'Demo team');
  assert.equal(data.team.owner, undefined);
});

test('task filter returns only matching demo contributions', async () => {
  const saved = await logContribution({ taskId: demoTaskIds[1], summary: 'Filtered entry' });
  assert.equal(saved.status, 201);
  const { contribution } = await saved.json();
  const board = await (await fetch(`${base}/demo?taskId=${demoTaskIds[1]}`)).json();
  assert.deepEqual(board.contributions.map(item => item._id), [contribution._id]);
  assert.equal(board.tasks.length, 3);
  const empty = await (await fetch(`${base}/demo?taskId=${demoTaskIds[2]}`)).json();
  assert.deepEqual(empty.contributions, []);
  assert.equal((await fetch(`${base}/demo?taskId=unknown`)).status, 400);
});

test('a status update is stored and survives reconnecting and reseeding', async () => {
  const response = await update(demoTaskIds[0], 'done');
  assert.equal(response.status, 200);
  assert.equal((await response.json()).task.status, 'done');
  await mongoose.disconnect();
  await connectDB();
  assert.equal((await Task.findById(demoTaskIds[0])).status, 'done');
  execFileSync(process.execPath, ['seed.mjs'], { env: { ...process.env, DSN: databaseUrl } });
  const data = await (await fetch(`${base}/demo`)).json();
  assert.equal(data.tasks[0].status, 'done');
  assert.equal(data.tasks.length, 3);
});

test('invalid status does not change the stored task', async () => {
  assert.equal((await update(demoTaskIds[0], 'finished')).status, 400);
  assert.equal((await Task.findById(demoTaskIds[0])).status, 'done');
});

test('malformed IDs and missing tasks return useful errors', async () => {
  assert.equal((await update('bad-id', 'open')).status, 400);
  assert.equal((await update('000000000000000000009999', 'open')).status, 404);
});

test('tasks outside the public demo cannot be changed', async () => {
  const task = await Task.create({ title: 'Private task', team: demoTeamId });
  assert.equal((await update(task._id.toString(), 'done')).status, 404);
  assert.equal((await Task.findById(task._id)).status, 'open');
});

test('a demo ID attached to a different team cannot be changed', async () => {
  await Task.updateOne({ _id: demoTaskIds[2] }, { team: new mongoose.Types.ObjectId() });
  assert.equal((await update(demoTaskIds[2], 'done')).status, 404);
  assert.equal((await Task.findById(demoTaskIds[2])).status, 'open');
});

test('malformed JSON returns an error rather than crashing', async () => {
  const response = await fetch(`${base}/tasks/${demoTaskIds[0]}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{'
  });
  assert.equal(response.status, 400);
  assert.ok((await response.json()).error);
  assert.equal((await fetch(`${base}/demo`)).status, 200);
});

test('contributions reject negative hours and non-web proof links', async () => {
  const contribution = new Contribution({
    task: demoTaskIds[0], team: demoTeamId, author: demoUserId,
    summary: 'Worked on the board', proofUrl: 'javascript:alert(1)', hours: -1
  });
  const error = contribution.validateSync();
  assert.ok(error.errors.hours);
  assert.ok(error.errors.proofUrl);
  contribution.hours = 2;
  contribution.proofUrl = 'https://example.com/proof';
  assert.equal(contribution.validateSync(), undefined);
});

function logContribution(overrides = {}) {
  return fetch(`${base}/contributions`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      taskId: demoTaskIds[0], summary: ' Built the form ',
      proofUrl: ' https://example.com/proof ', ...overrides
    })
  });
}

test('contribution is stored, listed after reconnect and preserved by reseeding', async () => {
  const response = await logContribution({ author: 'someone-else', team: 'another-team', hours: 99 });
  assert.equal(response.status, 201);
  const { contribution } = await response.json();
  assert.equal(contribution.summary, 'Built the form');
  assert.equal(contribution.proofUrl, 'https://example.com/proof');
  await mongoose.disconnect();
  await connectDB();
  execFileSync(process.execPath, ['seed.mjs'], { env: { ...process.env, DSN: databaseUrl } });
  const stored = await Contribution.findById(contribution._id);
  assert.equal(stored.author.toString(), demoUserId);
  assert.equal(stored.team.toString(), demoTeamId);
  assert.equal(stored.hours, 0);
  const board = await (await fetch(`${base}/demo`)).json();
  assert.ok(board.contributions.some(item => item._id === contribution._id));
});

test('invalid contribution fields cannot create records', async () => {
  const count = await Contribution.countDocuments();
  for (const invalid of [
    { summary: '' }, { summary: '   ' }, { summary: 'a'.repeat(501) }, { summary: {} },
    { proofUrl: 'javascript:alert(1)' }, { proofUrl: 'not a link' }, { proofUrl: null },
    { proofUrl: `https://example.com/${'a'.repeat(2000)}` }, { taskId: 'bad-id' }, { taskId: {} }
  ]) {
    assert.equal((await logContribution(invalid)).status, 400, JSON.stringify(invalid));
  }
  const missing = await fetch(`${base}/contributions`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}'
  });
  assert.equal(missing.status, 400);
  assert.equal(await Contribution.countDocuments(), count);
});

test('contributions cannot target non-demo, missing, or other-team tasks', async () => {
  const count = await Contribution.countDocuments();
  const privateTask = await Task.create({ title: 'Another task', team: demoTeamId });
  assert.equal((await logContribution({ taskId: privateTask._id.toString() })).status, 404);
  // An earlier test moved this designated ID to a different team.
  assert.equal((await logContribution({ taskId: demoTaskIds[2] })).status, 404);
  await Task.deleteOne({ _id: demoTaskIds[1] });
  assert.equal((await logContribution({ taskId: demoTaskIds[1] })).status, 404);
  assert.equal(await Contribution.countDocuments(), count);
});

test('board does not expose contributions outside the fictional demo', async () => {
  const hidden = await Contribution.create([
    { task: demoTaskIds[0], team: new mongoose.Types.ObjectId(), author: demoUserId, summary: 'Other team', proofUrl: 'https://example.com', hours: 0 },
    { task: demoTaskIds[0], team: demoTeamId, author: new mongoose.Types.ObjectId(), summary: 'Other user', proofUrl: 'https://example.com', hours: 0 },
    { task: new mongoose.Types.ObjectId(), team: demoTeamId, author: demoUserId, summary: 'Other task', proofUrl: 'https://example.com', hours: 0 }
  ]);
  const board = await (await fetch(`${base}/demo`)).json();
  assert.ok(board.contributions.length > 0);
  for (const record of hidden) assert.ok(!board.contributions.some(item => item._id === record._id.toString()));
});

test('a teammate can join by invite and get credit for a contribution', async t => {
  const app = express();
  app.engine('handlebars', engine());
  app.set('view engine', 'handlebars');
  app.use('/teams', teamRoutes(randomBytes(32).toString('hex')));
  const privateServer = app.listen(0, '127.0.0.1');
  await once(privateServer, 'listening');
  t.after(() => new Promise(resolve => privateServer.close(resolve)));
  const root = 'http://127.0.0.1:' + privateServer.address().port;
  let cookie = '';
  let csrf = '';
  async function visit(path, fields) {
    const options = { redirect: 'manual', headers: { Cookie: cookie } };
    if (fields) {
      options.method = 'POST';
      options.body = new URLSearchParams({ csrf, ...fields });
    }
    const response = await fetch(root + path, options);
    const updatedCookie = response.headers.get('set-cookie');
    if (updatedCookie) cookie = updatedCookie.split(';')[0];
    const html = await response.text();
    csrf = html.match(/name="csrf" value="([^"]+)"/)?.[1] || csrf;
    return { status: response.status, html };
  }

  const owner = await User.create({ username: 'owner', hash: 'unused-in-test' });
  const team = await Team.create({ name: 'Private project', owner: owner._id, members: [owner._id], inviteCode: 'class-project' });
  const task = await Task.create({ team: team._id, title: 'Write the draft' });
  const board = '/teams/' + team.id;

  await visit('/teams');
  await visit('/teams/register', { username: 'peer', password: randomBytes(16).toString('hex') });
  await visit('/teams');
  assert.equal((await visit(board)).status, 404);

  await visit('/teams/join', { inviteCode: team.inviteCode });
  const saved = await visit(board + '/contributions', {
    taskId: task.id, summary: 'Draft ready', proofUrl: 'https://example.org/draft'
  });
  assert.equal(saved.status, 303);

  const report = (await visit(board)).html;
  assert.match(report, /<h3>peer \(1\)<\/h3>\s*<ul>\s*<li>Draft ready/);
});
