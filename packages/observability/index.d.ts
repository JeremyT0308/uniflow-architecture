export declare class StructuredLogger {
  constructor(service?: string);
  log(message: unknown, ...optionalParams: unknown[]): void;
  error(message: unknown, ...optionalParams: unknown[]): void;
  warn(message: unknown, ...optionalParams: unknown[]): void;
  debug(message: unknown, ...optionalParams: unknown[]): void;
  verbose(message: unknown, ...optionalParams: unknown[]): void;
  fatal(message: unknown, ...optionalParams: unknown[]): void;
}

export declare function requestLoggingMiddleware(service: string): (
  request: import('express').Request,
  response: import('express').Response,
  next: import('express').NextFunction,
) => void;

export declare function currentRequestId(): string | undefined;
