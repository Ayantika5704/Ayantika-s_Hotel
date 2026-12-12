import { env } from './src/configs/env.js';
import { app } from './src/app.js';
import { connectDB, disconnectDB } from './src/db/db.js';
import { seedDefaults } from './src/db/seed.js';

let serverInstance = null;

async function startServer() {
  try {
    await connectDB();
    await seedDefaults();

    serverInstance = app.listen(env.port, () => {
      console.log(`[server] Saffron & Olive API listening on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('[server] Fatal startup error:', err);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n[server] Received ${signal}, shutting down gracefully...`);
  if (serverInstance) {
    await new Promise((resolve) => serverInstance.close(resolve));
  }
  await disconnectDB();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
