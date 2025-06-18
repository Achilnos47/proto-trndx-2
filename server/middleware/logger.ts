import winston from 'winston';
import { Request, Response, NextFunction } from 'express';

// Configure Winston logger
export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'trndx-api' },
  transports: [
    // Write to all logs with level `info` and below to `combined.log`
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    // If we're not in production then log to the `console`
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

// Performance logging middleware
export function performanceLogger(req: Request, res: Response, next: NextFunction) {
  const startTime = Date.now();
  
  // Log request start
  logger.info(`${req.method} ${req.url} - Started`, {
    method: req.method,
    url: req.url,
    userAgent: req.get('User-Agent'),
    ip: req.ip,
    timestamp: new Date().toISOString()
  });

  // Override res.end to capture response time
  const originalEnd = res.end;
  res.end = function(...args: any[]) {
    const duration = Date.now() - startTime;
    
    // Log request completion
    logger.info(`${req.method} ${req.url} - Completed`, {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      timestamp: new Date().toISOString()
    });

    // Log slow requests (>1000ms)
    if (duration > 1000) {
      logger.warn(`Slow request detected: ${req.method} ${req.url}`, {
        method: req.method,
        url: req.url,
        duration: `${duration}ms`,
        statusCode: res.statusCode
      });
    }

    originalEnd.apply(this, args);
  };

  next();
}

// Error logging middleware
export function errorLogger(err: any, req: Request, res: Response, next: NextFunction) {
  logger.error('Request error', {
    error: err.message,
    stack: err.stack,
    method: req.method,
    url: req.url,
    statusCode: res.statusCode,
    timestamp: new Date().toISOString()
  });

  next(err);
}

// Database operation logger
export function logDatabaseOperation(operation: string, table: string, duration?: number) {
  logger.info(`Database operation: ${operation}`, {
    operation,
    table,
    duration: duration ? `${duration}ms` : undefined,
    timestamp: new Date().toISOString()
  });
}

// API rate limit logger
export function logRateLimit(endpoint: string, userId?: number) {
  logger.warn(`Rate limit hit for endpoint: ${endpoint}`, {
    endpoint,
    userId,
    timestamp: new Date().toISOString()
  });
}