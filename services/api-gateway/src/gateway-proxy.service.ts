import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';

type ServiceName = 'identity' | 'projects' | 'notifications';

@Injectable()
export class GatewayProxyService {
  constructor(private readonly config: ConfigService) {}

  async forward(service: ServiceName, request: Request, response: Response): Promise<void> {
    const target = this.serviceUrl(service);
    const internalPath = request.originalUrl.replace(/^\/api(?=\/|$)/, '') || '/';
    const targetUrl = new URL(internalPath, target);
    const headers = new Headers();
    for (const header of ['accept', 'content-type', 'authorization', 'x-request-id']) {
      const value = request.headers[header];
      if (typeof value === 'string') headers.set(header, value);
    }

    const method = request.method.toUpperCase();
    const body = method === 'GET' || method === 'HEAD'
      ? undefined
      : JSON.stringify(request.body ?? {});

    try {
      const upstream = await fetch(targetUrl, { method, headers, body });
      response.status(upstream.status);
      const contentType = upstream.headers.get('content-type');
      if (contentType) response.setHeader('content-type', contentType);
      const payload = Buffer.from(await upstream.arrayBuffer());
      response.send(payload);
    } catch {
      response.status(502).json({
        statusCode: 502,
        error: 'Bad Gateway',
        message: `No fue posible contactar al servicio ${service}.`,
      });
    }
  }

  async health(): Promise<{ status: 'ok' | 'degraded'; services: Record<ServiceName, 'ok' | 'unavailable'> }> {
    const names: ServiceName[] = ['identity', 'projects', 'notifications'];
    const checks = await Promise.all(names.map(async (name) => {
      try {
        const response = await fetch(new URL('/health', this.serviceUrl(name)), { signal: AbortSignal.timeout(1500) });
        return [name, response.ok ? 'ok' : 'unavailable'] as const;
      } catch {
        return [name, 'unavailable'] as const;
      }
    }));
    const services = Object.fromEntries(checks) as Record<ServiceName, 'ok' | 'unavailable'>;
    return {
      status: Object.values(services).every((state) => state === 'ok') ? 'ok' : 'degraded',
      services,
    };
  }

  private serviceUrl(service: ServiceName): string {
    const variable = {
      identity: 'IDENTITY_SERVICE_URL',
      projects: 'PROJECT_SERVICE_URL',
      notifications: 'NOTIFICATION_SERVICE_URL',
    }[service];
    const fallback = {
      identity: 'http://127.0.0.1:3001',
      projects: 'http://127.0.0.1:3002',
      notifications: 'http://127.0.0.1:3003',
    }[service];
    return this.config.get<string>(variable) ?? fallback;
  }
}
