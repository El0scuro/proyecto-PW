import { createHmac } from 'node:crypto';
import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { AdminGuard } from './auth.guard.js';
import { StaffGuard } from './staff.guard.js';

const TEST_SECRET = 'test-auth-token-secret';
const originalSecret = process.env.AUTH_TOKEN_SECRET;

function createToken(rol: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'usuario@uv.cl',
      correo: 'usuario@uv.cl',
      nombre: 'Usuario UV',
      rol,
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  ).toString('base64url');
  const signature = createHmac('sha256', TEST_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function contextFor(token: string): ExecutionContext {
  const request = { headers: { authorization: `Bearer ${token}` } };
  return {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe('role guards', () => {
  beforeEach(() => {
    process.env.AUTH_TOKEN_SECRET = TEST_SECRET;
  });

  afterAll(() => {
    if (originalSecret === undefined) {
      delete process.env.AUTH_TOKEN_SECRET;
    } else {
      process.env.AUTH_TOKEN_SECRET = originalSecret;
    }
  });

  it('allows only administrators through the admin guard', () => {
    expect(
      new AdminGuard().canActivate(contextFor(createToken('administrador'))),
    ).toBe(true);
    expect(() =>
      new AdminGuard().canActivate(contextFor(createToken('secretaria'))),
    ).toThrow(ForbiddenException);
  });

  it('allows secretaries and administrators through the staff guard', () => {
    const guard = new StaffGuard();
    expect(guard.canActivate(contextFor(createToken('secretaria')))).toBe(true);
    expect(
      guard.canActivate(contextFor(createToken('administrador'))),
    ).toBe(true);
    expect(() =>
      guard.canActivate(contextFor(createToken('estudiante'))),
    ).toThrow(ForbiddenException);
  });

  it('rejects invalid token signatures', () => {
    expect(() =>
      new StaffGuard().canActivate(contextFor('bad-payload.bad-signature')),
    ).toThrow(UnauthorizedException);
  });
});
