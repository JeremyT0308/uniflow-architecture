import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { StructuredLogger, requestLoggingMiddleware } from '@uniflow/observability';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { logger: new StructuredLogger('api-gateway') });
  app.use(helmet({ contentSecurityPolicy: false }));
  app.setGlobalPrefix('api');
  app.use(requestLoggingMiddleware('api-gateway'));
  const corsOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.enableCors({
    origin: corsOrigins,
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['content-type', 'authorization', 'x-request-id'],
    exposedHeaders: ['x-request-id'],
    credentials: false,
    maxAge: 600,
  });
  const port = Number(process.env.PORT ?? process.env.API_GATEWAY_PORT ?? 8080);
  await app.listen(port, '127.0.0.1');
  console.log(`api-gateway listening on http://localhost:${port}`);
}

void bootstrap();
