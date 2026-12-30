import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { StructuredLogger, requestLoggingMiddleware } from '@uniflow/observability';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { logger: new StructuredLogger('identity-service') });
  app.use(requestLoggingMiddleware('identity-service'));
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
  const port = Number(process.env.PORT ?? process.env.IDENTITY_PORT ?? 3001);
  await app.listen(port, '127.0.0.1');
  console.log(`identity-service listening on http://localhost:${port}`);
}

void bootstrap();
