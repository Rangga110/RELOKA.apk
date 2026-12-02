import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

const MOBILE_TOKEN_SECRET =
  process.env.MOBILE_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface PairingRecord {
  uid: string;
  email: string;
  name?: string;
  picture?: string;
  expiresAt: number;
}

const pairingCodes = new Map<string, PairingRecord>();

function cleanupExpiredPairingCodes() {
  const now = Date.now();
  for (const [code, rec] of pairingCodes.entries()) {
    if (rec.expiresAt <= now) {
      pairingCodes.delete(code);
    }
  }
}

export function issueMobilePairingCode(user: {
  uid: string;
  email?: string;
  name?: string;
  picture?: string;
}): { code: string; expiresInSec: number } {
  cleanupExpiredPairingCodes();
  const code = String(crypto.randomInt(100000, 1000000));
  const expiresInSec = 600; // 10 minutes
  pairingCodes.set(code, {
    uid: user.uid,
    email: user.email || 'sobat.reloka@malang.id',
    name: user.name,
    picture: user.picture,
    expiresAt: Date.now() + expiresInSec * 1000,
  });
  return { code, expiresInSec };
}

export function exchangeMobilePairingCode(codeInput: string): {
  token: string;
  uid: string;
  email: string;
  name?: string;
} | null {
  cleanupExpiredPairingCodes();
  const code = codeInput.trim();
  if (!/^\d{6}$/.test(code)) {
    return null;
  }

  const record = pairingCodes.get(code);
  if (!record || record.expiresAt <= Date.now()) {
    pairingCodes.delete(code);
    return null;
  }

  // Single-use code
  pairingCodes.delete(code);

  const payload = {
    uid: record.uid,
    email: record.email,
    name: record.name || 'Sobat RELOKA',
    picture: record.picture || '',
    exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', MOBILE_TOKEN_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  return {
    token: `reloka_m_${encodedPayload}.${signature}`,
    uid: record.uid,
    email: record.email,
    name: record.name,
  };
}

function verifyMobileBearerToken(token: string): DecodedIdToken | null {
  const raw = token.slice('reloka_m_'.length);
  const parts = raw.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', MOBILE_TOKEN_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as {
      uid?: string;
      email?: string;
      name?: string;
      picture?: string;
      exp?: number;
    };
    if (!parsed.uid || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return {
      uid: parsed.uid,
      email: parsed.email,
      name: parsed.name,
      picture: parsed.picture,
      aud: 'reloka-mobile',
      auth_time: Math.floor(Date.now() / 1000),
      exp: parsed.exp,
      firebase: {
        identities: {},
        sign_in_provider: 'custom',
      },
      iat: Math.floor(Date.now() / 1000),
      iss: 'reloka-mobile',
      sub: parsed.uid,
    } as DecodedIdToken;
  } catch {
    return null;
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Token autentikasi tidak ditemukan.' });
  }

  const token = authHeader.split('Bearer ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: Format token tidak valid.' });
  }

  if (token.startsWith('reloka_m_')) {
    const mobileUser = verifyMobileBearerToken(token);
    if (!mobileUser) {
      return res.status(401).json({ error: 'Unauthorized: Sesi Android tidak valid atau kedaluwarsa.' });
    }
    req.user = mobileUser;
    return next();
  }

  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({ error: 'Unauthorized: Sesi login tidak valid atau kedaluwarsa.' });
  }
};
