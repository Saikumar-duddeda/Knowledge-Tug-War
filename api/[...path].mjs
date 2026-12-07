import app from '../backend/app.js';
import { connectDB, isDBConnected } from '../backend/config/db.js';
import { ensureSeeded } from '../backend/seed/seedDatabase.js';
import { warmQuestionCache } from '../backend/services/questionService.js';
import { getEnrichedSubjects } from '../backend/controllers/subjectController.js';

let connectionPromise = null;

async function ensureReady() {
  if (isDBConnected()) return;
  if (!connectionPromise) {
    connectionPromise = connectDB({
      onConnectedSeed: async () => {
        await ensureSeeded();
      },
    })
      .then(async () => {
        await Promise.all([warmQuestionCache(), getEnrichedSubjects()]).catch(() => {});
      })
      .catch((err) => {
        connectionPromise = null;
        throw err;
      });
  }
  return connectionPromise;
}

export default async function handler(req, res) {
  try {
    await ensureReady();
  } catch (err) {
    return res.status(503).json({
      success: false,
      error: `Database connection failed: ${err.message}`,
    });
  }
  return app(req, res);
}
