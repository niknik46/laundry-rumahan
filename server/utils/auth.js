import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

/**
 * Hash PIN dengan bcrypt
 */
export async function hashPin(pin) {
  return await bcrypt.hash(pin, SALT_ROUNDS);
}

/**
 * Verify PIN
 */
export async function verifyPin(pin, hash) {
  return await bcrypt.compare(pin, hash);
}

/**
 * Generate access token (short-lived)
 */
export function generateAccessToken(user) {
  return jwt.sign(
    { 
      id: user.id, 
      name: user.name, 
      role: user.role 
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

/**
 * Generate refresh token (long-lived)
 */
export function generateRefreshToken(user) {
  return jwt.sign(
    { 
      id: user.id,
      type: 'refresh'
    },
    JWT_SECRET,
    { expiresIn: JWT_REFRESH_EXPIRES_IN }
  );
}

/**
 * Verify token
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

/**
 * Generate random token
 */
export function generateRandomToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Validate PIN format (4-8 digits)
 */
export function isValidPin(pin) {
  return /^[0-9]{4,8}$/.test(pin);
}
