import crypto from 'node:crypto';
import { cookies } from 'next/headers';

const COOKIE_NAME = 'studio_admin_session';

const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

/** Null when no password is configured, which keeps the admin area locked. */
export function getExpectedPassword(): string | null {
  return process.env.ADMIN_PASSWORD?.trim() || null;
}

function safeEqual(a: string, b: string): boolean {
  const digest = (v: string) => crypto.createHash('sha256').update(v).digest();
  return crypto.timingSafeEqual(digest(a), digest(b));
}

export function checkPassword(password: unknown): boolean {
  const expected = getExpectedPassword();
  return Boolean(expected) && typeof password === 'string' && safeEqual(password, expected as string);
}

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET || `${getExpectedPassword()}_salt_creative_studio`;
  return crypto.createHash('sha256').update(secret).digest('hex');
}

export function createSessionToken(): string {
  const payload = `admin_${Date.now()}`;
  const hmac = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('hex');
  return `${payload}.${hmac}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!getExpectedPassword() || !token || !token.includes('.')) {
    return false;
  }
  const [payload, signature] = token.split('.');
  if (!payload || !signature) {
    return false;
  }
  const expectedHmac = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('hex');
  const issued = Number(payload.replace('admin_', ''));
  return safeEqual(signature, expectedHmac) && Date.now() - issued < SESSION_MS;
}

export function isAdminAuthenticated(): boolean {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    return verifySessionToken(token);
  } catch {
    return false;
  }
}

export { COOKIE_NAME };

