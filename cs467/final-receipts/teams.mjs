// Course reference: Homework 6 registration, bcrypt password checks and session regeneration.
// Session store reference: https://github.com/jdesboeufs/connect-mongo
import express from 'express';
import session from 'express-session';
import bcrypt from 'bcryptjs';
import MongoStore from 'connect-mongo';
import mongoose from 'mongoose';
import { randomBytes } from 'node:crypto';
import { promisify } from 'node:util';
import { User, Team, Task, Contribution } from './db.mjs';
import { demoTeamId, demoUserId } from './demo.mjs';

function field(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function fail(res, status, message) {
  return res.status(status).render('message', { message });
}

export function teamRoutes(secret) {
  const router = express.Router();
  router.use(session({
    name: 'receipts.sid', secret, resave: false, saveUninitialized: false,
    store: MongoStore.create({ client: mongoose.connection.getClient(), dbName: mongoose.connection.name }),
    cookie: { path: '/teams', httpOnly: true, sameSite: 'lax', secure: 'auto', maxAge: 7 * 24 * 60 * 60 * 1000 }
  }));
  router.use(express.urlencoded({ extended: false, limit: '12kb' }));
  router.use((req, res, next) => {
    res.set('Cache-Control', 'private, no-store');
    req.session.csrf ??= randomBytes(24).toString('hex');
    res.locals.csrf = req.session.csrf;
    res.locals.username = req.session.username;
    if (req.method === 'POST' && req.body?.csrf !== req.session.csrf) {
      return fail(res, 403, 'Refresh the page and submit the form again.');
    }
    next();
  });

  router.get('/', async (req, res) => {
    if (!req.session.userId) return res.render('signin');
    const teams = await Team.find({ members: req.session.userId, _id: { $ne: demoTeamId } })
      .select('name').sort({ name: 1 }).lean();
    res.render('teams', { teams });
  });

  router.post(['/register', '/login'], async (req, res) => {
    const username = field(req.body.username).toLowerCase();
    const password = req.body.password;
    if (!/^[a-z0-9_-]{3,32}$/.test(username) || typeof password !== 'string' ||
        password.length < 8 || Buffer.byteLength(password) > 72) {
      return fail(res, 400, 'Use a 3–32 character username and a password of at least 8 characters (up to 72 bytes).');
    }
    let user;
    if (req.path === '/register') {
      if (username === 'demo-student') return fail(res, 409, 'That username is taken.');
      try {
        user = await User.create({ username, hash: await bcrypt.hash(password, 10) });
      } catch (err) {
        if (err.code === 11000) return fail(res, 409, 'That username is taken.');
        throw err;
      }
    } else {
      user = await User.findOne({ username, _id: { $ne: demoUserId } });
      if (!user || !await bcrypt.compare(password, user.hash)) {
        return fail(res, 401, 'Incorrect username or password.');
      }
    }
    await promisify(req.session.regenerate).call(req.session);
    req.session.userId = user.id;
    req.session.username = user.username;
    await promisify(req.session.save).call(req.session);
    res.redirect(303, '/teams');
  });

  router.use((req, res, next) => {
    if (req.session.userId) return next();
    if (req.method === 'GET') return res.redirect(303, '/teams');
    return fail(res, 401, 'Sign in to use a private team.');
  });

  router.post('/logout', async (req, res) => {
    await promisify(req.session.destroy).call(req.session);
    res.clearCookie('receipts.sid', { path: '/teams' }).redirect(303, '/teams');
  });
  router.post('/create', async (req, res) => {
    const name = field(req.body.name);
    if (!name || name.length > 100) return fail(res, 400, 'Enter a team name of up to 100 characters.');
    const team = await Team.create({
      name, owner: req.session.userId, members: [req.session.userId],
      inviteCode: randomBytes(12).toString('hex')
    });
    res.redirect(303, '/teams/' + team.id);
  });
  router.post('/join', async (req, res) => {
    const inviteCode = field(req.body.inviteCode).toLowerCase();
    const team = await Team.findOneAndUpdate({ inviteCode, _id: { $ne: demoTeamId } },
      { $addToSet: { members: req.session.userId } });
    if (!team) return fail(res, 404, 'No team matches that invite code.');
    res.redirect(303, '/teams/' + team.id);
  });

  router.use('/:id', async (req, res, next) => {
    const { id } = req.params;
    if (mongoose.isObjectIdOrHexString(id) && id !== demoTeamId) {
      req.team = await Team.findOne({ _id: id, members: req.session.userId }).lean();
    }
    if (!req.team) return fail(res, 404, 'Team not found.');
    next();
  });
  router.get('/:id', async (req, res) => {
    const team = req.team;
    const [tasks, members, entries] = await Promise.all([
      Task.find({ team: team._id }).select('title').sort({ createdAt: 1 }).lean(),
      User.find({ _id: { $in: team.members } }).select('username').sort({ username: 1 }).lean(),
      Contribution.find({ team: team._id, author: { $in: team.members } })
        .select('author summary proofUrl').sort({ createdAt: -1 }).lean()
    ]);
    const byMember = new Map();
    for (const member of members) {
      byMember.set(String(member._id), { username: member.username, entries: [] });
    }
    for (const entry of entries) {
      const member = byMember.get(String(entry.author));
      if (member) member.entries.push(entry);
    }
    res.render('team', { team, tasks, report: Array.from(byMember.values()) });
  });
  router.post('/:id/tasks', async (req, res) => {
    const title = field(req.body.title);
    if (!title || title.length > 120) return fail(res, 400, 'Enter a task title of up to 120 characters.');
    await Task.create({ team: req.team._id, title });
    res.redirect(303, '/teams/' + req.team._id);
  });
  router.post('/:id/contributions', async (req, res) => {
    const { taskId } = req.body;
    if (!mongoose.isObjectIdOrHexString(taskId) || !await Task.exists({ _id: taskId, team: req.team._id })) {
      return fail(res, 400, 'Choose a task from this team.');
    }
    const summary = field(req.body.summary);
    const proofUrl = field(req.body.proofUrl);
    await Contribution.create({ team: req.team._id, task: taskId, author: req.session.userId, summary, proofUrl, hours: 0 });
    res.redirect(303, '/teams/' + req.team._id + '#report');
  });
  router.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.name === 'ValidationError') return fail(res, 400, Object.values(err.errors)[0].message);
    if (err.status === 413) return fail(res, 413, 'That form is too large.');
    return fail(res, 500, 'Could not complete the request. Please try again.');
  });
  return router;
}
