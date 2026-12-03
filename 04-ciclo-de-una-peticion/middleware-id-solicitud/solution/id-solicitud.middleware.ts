import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

export function idSolicitud(req: Request, res: Response, next: NextFunction) {
  res.setHeader('X-Id-Solicitud', randomUUID());
  next();
}
