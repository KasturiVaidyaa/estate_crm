import { connectDatabase, disconnectDatabase } from './config/db';
import { seedSampleWorkspace } from './services/seed.service';

const runSeed = async (): Promise<void> => {
  await connectDatabase();
  await seedSampleWorkspace();
  console.log('Seed completed successfully.');
  await disconnectDatabase();
};

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
