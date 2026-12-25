import mongoose from 'mongoose';
import { Problem } from './models.js';

const DAY = 86400000;
const schema = new mongoose.Schema({
  round: Number, user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  problem: String, points: Number, time: Number
});
schema.index({ round: 1, user: 1, problem: 1 }, { unique: true });
export const Acceptance = mongoose.model('Acceptance', schema);

export function selectRound(pool, now) {
  const round = Math.floor(now / DAY);
  const problems = ['easy', 'medium', 'hard'].map((level, i) => {
    const group = pool.filter(p => p.level === level);
    if (!group.length) throw new Error('Missing ' + level + ' problems');
    return { ...group[round % group.length], points: (i + 1) * 100 };
  });
  return { round, now, ends: (round + 1) * DAY, problems };
}

export async function currentRound(now) {
  const pool = await Problem.find({company:{$exists:false}}).select('title tag level').sort('_id').lean();
  return selectRound(pool, now);
}

export function standings(rows) {
  const players = new Map();
  for (const { user, points, time, problem } of rows) {
    if (!user) continue;
    const id = String(user._id);
    const player = players.get(id) || { id, name: user.name, score: 0, last: 0, solved: [] };
    player.score += points;
    player.last = Math.max(player.last, time);
    player.solved.push(problem);
    players.set(id, player);
  }
  return [...players.values()].sort((a,b) => b.score - a.score || a.last - b.last || a.id.localeCompare(b.id));
}
