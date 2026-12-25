const app = require('./app');
const connectDatabase = require('./config/db');
const env = require('./config/env');
const { ensureDemoUserSeeded } = require('./services/demoSeedService');

async function startServer() {
  try {
    await connectDatabase();
    await ensureDemoUserSeeded();

    app.listen(env.port, () => {
      console.log(`CreditBoost backend running on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
