import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

type Role = 'estudiante' | 'secretaria' | 'administrador';

interface AccessTokenPayload {
  sub: string;
  correo: string;
  nombre: string;
  rol: Role;
  exp: number;
}

export function getAccessTokenPayload(
  context: ExecutionContext,
): AccessTokenPayload {
  const request = context
    .switchToHttp()
    .getRequest<{ headers?: { authorization?: string } }>();
  const [scheme, token, extra] = (request.headers?.authorization ?? '').split(
    ' ',
  );
  if (scheme !== 'Bearer' || !token || extra !== undefined) {
    throw new UnauthorizedException('Se requiere un token Bearer válido.');
  }

  const [encodedPayload, encodedSignature, tokenExtra] = token.split('.');
  const secret = process.env.AUTH_TOKEN_SECRET;
  if (!encodedPayload || !encodedSignature || tokenExtra || !secret) {
    throw new UnauthorizedException('El token no es válido.');
  }

  const expectedSignature = createHmac('sha256', secret)
    .update(encodedPayload)
    .digest();
  const actualSignature = Buffer.from(encodedSignature, 'base64url');
  if (
    actualSignature.length !== expectedSignature.length ||
    !timingSafeEqual(actualSignature, expectedSignature)
  ) {
    throw new UnauthorizedException('El token no es válido.');
  }

  let claims: unknown;
  try {
    claims = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    );
  } catch {
    throw new UnauthorizedException('El token no es válido.');
  }

  if (
    typeof claims !== 'object' ||
    claims === null ||
    !('sub' in claims) ||
    typeof claims.sub !== 'string' ||
    !('correo' in claims) ||
    typeof claims.correo !== 'string' ||
    !('nombre' in claims) ||
    typeof claims.nombre !== 'string' ||
    !('rol' in claims) ||
    (claims.rol !== 'estudiante' &&
      claims.rol !== 'secretaria' &&
      claims.rol !== 'administrador') ||
    !('exp' in claims) ||
    typeof claims.exp !== 'number' ||
    claims.exp <= Math.floor(Date.now() / 1000)
  ) {
    throw new UnauthorizedException('El token no es válido.');
  }

  return claims as AccessTokenPayload;
}
