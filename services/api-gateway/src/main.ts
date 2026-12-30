import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env.PORT ?? process.env.API_GATEWAY_PORT ?? 8080);
  await app.listen(port, '127.0.0.1');
  console.log(`api-gateway listening on http://localhost:${port}`);
}

void bootstrap();
