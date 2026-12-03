import type { NextFunction, Request, Response } from 'express';

export function idSolicitud(req: Request, res: Response, next: NextFunction) {
  // Exercise: put a fresh random UUID in the X-Id-Solicitud response header
  next();
}
