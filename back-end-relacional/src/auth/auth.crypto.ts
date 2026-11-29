import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';

const PASSWORD_KEY_LENGTH = 64;
const fallbackTokenSecret = randomBytes(32).toString('hex');
const TOKEN_LIFETIME_SECONDS = 8 * 60 * 60;

function getTokenSecret(): string {
  return process.env.AUTH_TOKEN_SECRET ?? fallbackTokenSecret;
}

export interface AccessTokenPayload {
  sub: string;
  correo: string;
  nombre: string;
  rol: 'estudiante' | 'secretaria' | 'administrador';
  generacion?: number | null;
  sede?: string;
  exp: number;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const key = scryptSync(password, salt, PASSWORD_KEY_LENGTH);
  return `scrypt$${salt.toString('base64url')}$${key.toString('base64url')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, saltText, keyText, extra] = stored.split('$');

  if (scheme !== 'scrypt' || !saltText || !keyText || extra !== undefined) {
    const provided = Buffer.from(password);
    const expected = Buffer.from(stored);
    return (
      provided.length === expected.length && timingSafeEqual(provided, expected)
    );
  }

  const salt = Buffer.from(saltText, 'base64url');
  const expectedKey = Buffer.from(keyText, 'base64url');
  if (expectedKey.length !== PASSWORD_KEY_LENGTH) return false;

  const actualKey = scryptSync(password, salt, PASSWORD_KEY_LENGTH);
  return timingSafeEqual(actualKey, expectedKey);
}

export function createAccessToken(
  payload: Omit<AccessTokenPayload, 'exp'>,
): string {
  const encodedPayload = Buffer.from(
    JSON.stringify({
      ...payload,
      exp: Math.floor(Date.now() / 1000) + TOKEN_LIFETIME_SECONDS,
    }),
  ).toString('base64url');
  const signature = createHmac('sha256', getTokenSecret())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}
