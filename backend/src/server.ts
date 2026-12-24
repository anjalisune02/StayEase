import app from './app';
import { config } from './config';
import { logger } from './utils/logger';
import { connectDatabase } from './utils/prisma';

async function bootstrap() {
  try {
    await connectDatabase();

    const server = app.listen(config.port, () => {
      logger.info(`StayEase API Server running on port ${config.port} in ${config.nodeEnv} mode`);
      logger.info(`Health check available at http://localhost:${config.port}/api/health`);
    });

    const gracefulShutdown = () => {
      logger.info('Received shutdown signal. Closing HTTP server gracefully...');
      server.close(() => {
        logger.info('HTTP server closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);
  } catch (error) {
    logger.error('Failed to start server', { error });
    process.exit(1);
  }
}

bootstrap();
