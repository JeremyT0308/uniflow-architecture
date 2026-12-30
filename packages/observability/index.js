/* eslint-disable @typescript-eslint/no-require-imports */
const { randomUUID } = require('node:crypto');
const { AsyncLocalStorage } = require('node:async_hooks');

const requestContext = new AsyncLocalStorage();

class StructuredLogger {
  constructor(service = 'uniflow') {
    this.service = service;
  }

  log(message, ...optionalParams) {
    this.write('info', message, optionalParams);
  }

  error(message, ...optionalParams) {
    this.write('error', message, optionalParams);
  }

  warn(message, ...optionalParams) {
    this.write('warn', message, optionalParams);
  }

  debug(message, ...optionalParams) {
    this.write('debug', message, optionalParams);
  }

  verbose(message, ...optionalParams) {
    this.write('debug', message, optionalParams);
  }

  fatal(message, ...optionalParams) {
    this.write('fatal', message, optionalParams);
  }

  write(level, message, optionalParams) {
    const context = [...optionalParams].reverse().find((value) => typeof value === 'string' && !value.includes('\n'));
    const trace = optionalParams.find((value) => typeof value === 'string' && value.includes('\n'));
    const record = {
      timestamp: new Date().toISOString(),
      level,
      service: this.service,
      message: typeof message === 'string' ? message : JSON.stringify(message),
      ...(context ? { context } : {}),
      ...(trace ? { trace } : {}),
    };
    process.stdout.write(`${JSON.stringify(record)}\n`);
  }
}

function requestLoggingMiddleware(service) {
  return (request, response, next) => {
    const supplied = request.headers['x-request-id'];
    const requestId = typeof supplied === 'string' && /^[A-Za-z0-9._-]{1,100}$/.test(supplied)
      ? supplied
      : randomUUID();
    request.headers['x-request-id'] = requestId;
    const startedAt = process.hrtime.bigint();
    response.setHeader('x-request-id', requestId);
    response.once('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
      process.stdout.write(`${JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'info',
        event: 'http_request_completed',
        service,
        requestId,
        method: request.method,
        path: request.path,
        statusCode: response.statusCode,
        durationMs: Math.round(durationMs * 100) / 100,
      })}\n`);
    });
    requestContext.run({ requestId }, next);
  };
}

function currentRequestId() {
  return requestContext.getStore()?.requestId;
}

module.exports = { StructuredLogger, currentRequestId, requestLoggingMiddleware };
