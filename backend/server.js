import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { ensureSeeded } from './seed/seedDatabase.js';
import { warmQuestionCache } from './services/questionService.js';
import { getEnrichedSubjects } from './controllers/subjectController.js';

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });

const PORT = Number(process.env.PORT) || 5000;

let server = null;

async function startServer() {
  try {
    await connectDB({
      onConnectedSeed: async () => {
        await ensureSeeded();
      },
    });
    // Pre-warm question & subject caches cleanly so initial API hits serve from RAM
    warmQuestionCache()
      .then(() => getEnrichedSubjects())
      .catch(() => {});
  } catch (err) {
    console.error('Database startup warning:', err.message);
  }

  server = app.listen(PORT, () => {
    console.log(`Knowledge Tug API server listening on port ${PORT}`);
  });

  server.on('error', async (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Port ${PORT} is already in use by another process. Stop the existing server or set a different PORT in backend/.env.`
      );
    } else {
      console.error('HTTP server error:', err.message);
    }
    await disconnectDB();
    process.exit(1);
  });
}

async function shutdown(signal) {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
