import { ContextIdFactory } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { SesionService } from './sesion.service.js';

// Exercise: SesionService reads the headers of the current request (REQUEST).
// In a test there is no request: register it with registerRequestByContextId
// and get the service with resolve and the same contextId.
// Cover: the greeting with a user, the greeting without a user, an admin and a
// role that is not admin (or no role).
describe('SesionService', () => {
  it.todo('saluda al usuario que indica la cabecera x-usuario');
});
