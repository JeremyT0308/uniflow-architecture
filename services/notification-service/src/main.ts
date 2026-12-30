import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { StructuredLogger, requestLoggingMiddleware } from '@uniflow/observability';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { logger: new StructuredLogger('notification-service') });
  app.use(requestLoggingMiddleware('notification-service'));
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
  const port = Number(process.env.PORT ?? process.env.NOTIFICATION_PORT ?? 3003);
  await app.listen(port, '127.0.0.1');
  console.log(`notification-service listening on http://localhost:${port}`);
}

void bootstrap();
