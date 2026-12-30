import { createApp } from './app.js';
import { env, getAIProviderPublicStatus } from './config/env.js';
import { prisma } from './lib/prisma.js';
import { logger } from './lib/logger.js';

async function bootstrap() {
  await prisma.$connect();
  logger.info('Connected to PostgreSQL database.');

  const app = createApp();
  const aiStatus = getAIProviderPublicStatus();
  const server = app.listen(env.PORT, () => {
    logger.info(`ExamForge AI API running on http://localhost:${env.PORT}`);
    logger.info(`AI Provider: ${aiStatus.activeProvider} (${aiStatus.activeModel})`);
  });

  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  logger.error('Failed to start server:', err);
  process.exit(1);
});
