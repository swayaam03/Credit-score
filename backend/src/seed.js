const connectDatabase = require('./config/db');
const { ensureDemoUserSeeded, DEMO_CREDENTIALS } = require('./services/demoSeedService');

async function seed() {
  await connectDatabase();
  await ensureDemoUserSeeded({ forceReset: true });
  console.log('CreditBoost demo account seeded successfully:');
  console.log(`  Email:    ${DEMO_CREDENTIALS.email}`);
  console.log(`  Password: ${DEMO_CREDENTIALS.password}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
