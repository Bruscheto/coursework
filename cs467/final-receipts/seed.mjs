import mongoose from 'mongoose';
import { connectDB, User, Team, Task } from './db.mjs';
import { demoTeamId, demoUserId, demoTaskIds } from './demo.mjs';

try {
  await connectDB();
  await User.updateOne({ _id: demoUserId }, { $setOnInsert: {
    username: 'demo-student',
    hash: 'demo-account-login-disabled'
  } }, { upsert: true, runValidators: true });
  await Team.updateOne({ _id: demoTeamId }, { $setOnInsert: {
    name: 'Demo team',
    owner: demoUserId,
    members: [demoUserId],
    inviteCode: 'RECEIPTS-DEMO'
  } }, { upsert: true, runValidators: true });

  const titles = ['Sketch the task board', 'Build the status form', 'Try the deployed app'];
  for (let i = 0; i < titles.length; i++) {
    await Task.updateOne({ _id: demoTaskIds[i] }, { $setOnInsert: {
      team: demoTeamId,
      title: titles[i],
      status: 'open',
      assignee: demoUserId
    } }, { upsert: true, runValidators: true });
  }
  console.log("Demo is ready and existing statuses are unchanged");
} catch {
  console.error("Demo setup failed check DSN and make sure MongoDB is running");
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
