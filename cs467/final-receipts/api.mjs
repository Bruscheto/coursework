import express from 'express';
import mongoose from 'mongoose';
import { Team, Task, Contribution } from './db.mjs';
import { demoTeamId, demoTaskIds, demoUserId } from './demo.mjs';

export const api = express.Router();
api.use(express.json({ limit: '10kb' }));

api.get('/demo', async (req, res) => {
  const { taskId } = req.query;
  if (taskId !== undefined && !demoTaskIds.includes(taskId)) {
    return res.status(400).json({ error: 'Choose a demo task from the list.' });
  }
  try {
    const team = await Team.findById(demoTeamId).select('name').lean();
    if (!team) {
      return res.status(404).json({ error: 'Demo data is missing. Run npm run seed first.' });
    }
    const tasks = await Task.find({ team: demoTeamId, _id: { $in: demoTaskIds } })
      .select('title status').sort({ _id: 1 }).lean();
    const visibleTasks = taskId ? tasks.filter(task => task._id.toString() === taskId) : tasks;
    const contributions = await Contribution.find({
      team: demoTeamId, author: demoUserId, task: { $in: visibleTasks.map(task => task._id) }
    }).select('task summary proofUrl').sort({ createdAt: -1, _id: -1 }).lean();
    res.set('Cache-Control', 'no-store');
    res.json({ team, tasks, contributions });
  } catch {
    res.status(500).json({ error: 'Could not load the board. Please try again.' });
  }
});

api.patch('/tasks/:id', async (req, res) => {
  const status = req.body?.status;
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ error: 'Invalid task ID.' });
  }
  if (!['open', 'in-progress', 'done'].includes(status)) {
    return res.status(400).json({ error: 'Choose a status from the list.' });
  }
  // This public demo only allows changes to the three seeded tasks.
  if (!demoTaskIds.includes(req.params.id)) {
    return res.status(404).json({ error: 'Demo task not found.' });
  }
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, team: demoTeamId },
      { $set: { status } },
      { new: true, runValidators: true }
    ).select('title status');
    if (!task) {
      return res.status(404).json({ error: 'Demo task not found.' });
    }
    res.json({ task });
  } catch {
    res.status(500).json({ error: 'Could not save the status. Please try again.' });
  }
});

api.post('/contributions', async (req, res) => {
  const { taskId, summary, proofUrl } = req.body || {};
  if (typeof taskId !== 'string' || !mongoose.isObjectIdOrHexString(taskId)) {
    return res.status(400).json({ error: 'Choose a task from the list.' });
  }
  if (!demoTaskIds.includes(taskId)) {
    return res.status(404).json({ error: 'Demo task not found.' });
  }
  try {
    const task = await Task.exists({ _id: taskId, team: demoTeamId });
    if (!task) {
      return res.status(404).json({ error: 'Demo task not found.' });
    }

    const contribution = await Contribution.create({
      task: taskId,
      team: demoTeamId,
      author: demoUserId,
      summary: typeof summary === 'string' ? summary : '',
      proofUrl: typeof proofUrl === 'string' ? proofUrl : '',
      hours: 0
    });
    res.status(201).json({
      contribution: {
        _id: contribution._id,
        task: contribution.task,
        summary: contribution.summary,
        proofUrl: contribution.proofUrl
      }
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: Object.values(err.errors)[0].message });
    }
    res.status(500).json({ error: 'Could not save your contribution. Please try again.' });
  }
});

api.use((req, res) => res.status(404).json({ error: 'API route not found.' }));
api.use((err, req, res, next) => {
  res.status(err.status === 413 ? 413 : 400).json({ error: 'Could not read the request. Please check your input.' });
});
