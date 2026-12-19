// Schema reference: https://mongoosejs.com/docs/guide.html
import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  hash: { type: String, required: true }
}, { timestamps: true });

const TeamSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  inviteCode: { type: String, required: true, unique: true, trim: true }
}, { timestamps: true });

const TaskSchema = new mongoose.Schema({
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  title: { type: String, required: true, trim: true },
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  status: { type: String, enum: ['open', 'in-progress', 'done'], default: 'open', required: true },
  dueDate: Date
}, { timestamps: true });

const summaryMessage = 'Write a short summary (1–500 characters).';
const proofMessage = 'Use an http or https link, up to 2000 characters.';

const ContributionSchema = new mongoose.Schema({
  task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  summary: { type: String, trim: true, required: [true, summaryMessage], maxlength: [500, summaryMessage] },
  proofUrl: {
    type: String,
    trim: true,
    required: [true, proofMessage],
    maxlength: [2000, proofMessage],
    validate: {
      validator(value) {
        const url = URL.parse(value);
        return url?.protocol === 'https:' || url?.protocol === 'http:';
      },
      message: proofMessage
    }
  },
  hours: { type: Number, required: true, min: 0 },
  confirmedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

export const User = mongoose.model('User', UserSchema);
export const Team = mongoose.model('Team', TeamSchema);
export const Task = mongoose.model('Task', TaskSchema);
export const Contribution = mongoose.model('Contribution', ContributionSchema);

export async function connectDB() {
  if (!process.env.DSN) {
    throw new Error("No DSN");
  }
  await mongoose.connect(process.env.DSN, { serverSelectionTimeoutMS: 5000 });
}
