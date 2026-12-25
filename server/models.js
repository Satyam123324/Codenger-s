import mongoose from 'mongoose';
const { Schema, model } = mongoose;

export const User = model('User', new Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, default: 'user' },
  solved: [{ type: Schema.Types.ObjectId, ref: 'Problem' }],
  bookmarks: [{ type: Schema.Types.ObjectId }],
  days: [String],
  bankDone: [Number],
  notes: { type: Map, of: String, default: {} },
  plan: Schema.Types.Mixed,
  quiz: [{ score: Number, total: Number, at: { type: Date, default: Date.now } }],
}, { timestamps: true }));

export const Video = model('Video', new Schema({
  title: String, youtubeId: String, topic: String, notes: String,
}, { timestamps: true }));

export const Article = model('Article', new Schema({
  title: String, topic: String, body: String, link: String,
}, { timestamps: true }));

export const Problem = model('Problem', new Schema({
  title: {type:String,unique:true}, level: String, company: String, tag: String, source: String, statement: String, constraints: String,
  hints: [String],
  tests: [{ input: String, output: String }],
}));

export const Question = model('Question', new Schema({
  q: {type:String,unique:true}, options: [String], answer: Number, topic: String, why: String,
}));

export const Post = model('Post', new Schema({
  author: { type: Schema.Types.ObjectId, ref: 'User' },
  text: String,
  tag: { type: String, default: 'Update' },
  likes: [{ type: Schema.Types.ObjectId }],
}, { timestamps: true }));
