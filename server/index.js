import { Acceptance } from './arena.js';
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import routes from './routes.js';
import { seed } from './seed.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3010' }));
app.use(express.json({ limit: '200kb' }));
app.use('/api', routes);

if (process.env.NODE_ENV === 'production') {
  const dist = fileURLToPath(new URL('../client/dist/', import.meta.url));
  app.use('/api', (_, res) => res.status(404).json({ error: 'Unknown endpoint' }));
  app.use(express.static(dist));
  app.get('*', (_, res) => res.sendFile(path.join(dist, 'index.html')));
}

async function connect() {
  if (process.env.NODE_ENV === 'production' && (!process.env.MONGO_URI || !process.env.CLIENT_URL || !(process.env.JWT_SECRET?.length >= 32) || process.env.JWT_SECRET.startsWith('change-this'))) throw new Error('Configure MongoDB, client URL and a strong JWT secret');
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/codenger', { serverSelectionTimeoutMS: 3000 });
    console.log('Connected to MongoDB');
  } catch (e) {
    if (process.env.NODE_ENV === "production") throw e;
    console.log('Could not reach MongoDB (' + e.message + ').');
    console.log('Starting a built-in local database instead. The first run downloads it, please wait...');
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const dbPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '.data');
    fs.mkdirSync(dbPath, { recursive: true });
    const mongod = await MongoMemoryServer.create({ instance: { dbPath, storageEngine: 'wiredTiger' } });
    await mongoose.connect(mongod.getUri('codenger'));
    console.log('Built-in database ready. Your data is saved in server/.data');
  }
}

connect()
  .then(async () => {
    await seed();
    await Acceptance.init();
    app.listen(process.env.PORT || 5000, process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1", () => console.log('API ready on port', process.env.PORT || 5000));
  })
  .catch((e) => { console.error('Could not start the database:', e.message); process.exit(1); });
