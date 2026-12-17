import { createApp } from './app';
import { connectDatabase, isUsingInMemoryDb } from './config/db';
import { env } from './config/env';
import { seedSampleWorkspace } from './services/seed.service';

const bootstrap = async (): Promise<void> => {
  await connectDatabase();

  if (env.nodeEnv !== 'production' || isUsingInMemoryDb()) {
    await seedSampleWorkspace();
  }

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`Estate CRM backend running on http://localhost:${env.port}`);
  });
};

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
