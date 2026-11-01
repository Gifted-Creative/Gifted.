import crypto from 'crypto';
import { promisify } from 'util';

const pbkdf2Async = promisify(crypto.pbkdf2);

/**
 * Hardened Password Security Configuration & Self-Describing Format Specs
 *
 * Format: $pbkdf2-sha512$i=<iterations>$<salt>$<hash>
 * - algorithm: strictly 'pbkdf2-sha512'
 * - iterations: 220,000 (compliant with modern OWASP recommendations for PBKDF2-HMAC-SHA512)
 * - safe iteration bounds: 10,000 to 1,000,000 (defends against DoS and negative/zero values)
 * - salt: 16 cryptographically secure random bytes (32 hex characters, max 128 hex chars)
 * - hash: 64 bytes derived key (128 hex characters)
 */

export const DEFAULT_HASH_ALGORITHM = 'pbkdf2-sha512';
export const TARGET_PBKDF2_ITERATIONS = 220000;
export const MIN_PBKDF2_ITERATIONS = 10000;
export const MAX_PBKDF2_ITERATIONS = 1000000;
export const LEGACY_UNVERSIONED_ITERATIONS = 10000;
export const HASH_KEY_LENGTH = 64; // 64 bytes = 128 hex characters
export const SALT_BYTE_LENGTH = 16; // 16 bytes = 32 hex characters

export interface ParsedHashInfo {
  format: 'versioned' | 'legacy_unversioned' | 'legacy_demo' | 'invalid';
  algorithm: string;
  iterations: number;
  salt: string;
  hash: string;
}

export interface VerifyResult {
  valid: boolean;
  needsRehash: boolean;
  isDemoCode?: boolean;
  algorithm?: string;
  iterations?: number;
  code?: string;
}

/**
 * Validates hexadecimal encoding and optional exact length or min/max bounds
 */
export function isValidHex(str: unknown, minLen = 1, maxLen = Infinity): boolean {
  if (typeof str !== 'string') return false;
  if (str.length < minLen || str.length > maxLen) return false;
  if (str.length % 2 !== 0) return false;
  return /^[0-9a-fA-F]+$/.test(str);
}

/**
 * Constant-time hex string comparison to defend against timing side-channels
 */
export function timingSafeEqualHex(a: unknown, b: unknown): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  if (a.length % 2 !== 0) return false;
  try {
    const bufA = Buffer.from(a, 'hex');
    const bufB = Buffer.from(b, 'hex');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

/**
 * Constant-time UTF-8 string comparison
 */
export function timingSafeEqualString(a: unknown, b: unknown): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  try {
    const bufA = Buffer.from(a, 'utf8');
    const bufB = Buffer.from(b, 'utf8');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

/**
 * Inspects and rigorously validates stored hash format into structured metadata.
 * Rejects malformed hashes, unsupported algorithms, invalid lengths, and unsafe iteration counts.
 */
export function parseStoredHash(storedHash: unknown): ParsedHashInfo {
  const invalidResult: ParsedHashInfo = {
    format: 'invalid',
    algorithm: 'unknown',
    iterations: 0,
    salt: '',
    hash: '',
  };

  if (!storedHash || typeof storedHash !== 'string') {
    return invalidResult;
  }

  const trimmed = storedHash.trim();

  // 1. Versioned self-describing format: $pbkdf2-sha512$i=220000$<salt>$<hash>
  if (trimmed.startsWith('$')) {
    const parts = trimmed.split('$');
    // Must be ['', algorithm, 'i=...', salt, hash]
    if (parts.length !== 5 || parts[0] !== '') {
      return invalidResult;
    }

    const algorithm = parts[1];
    // Strict algorithm whitelist - only pbkdf2-sha512 is supported
    if (algorithm !== DEFAULT_HASH_ALGORITHM) {
      return {
        format: 'invalid',
        algorithm: algorithm || 'unknown',
        iterations: 0,
        salt: '',
        hash: '',
      };
    }

    // Strict iteration validation (must be i=<integer> between 10,000 and 1,000,000)
    const itersMatch = parts[2].match(/^i=([1-9]\d*)$/);
    if (!itersMatch) {
      return invalidResult;
    }

    const iterations = parseInt(itersMatch[1], 10);
    if (
      !Number.isFinite(iterations) ||
      iterations < MIN_PBKDF2_ITERATIONS ||
      iterations > MAX_PBKDF2_ITERATIONS
    ) {
      return invalidResult;
    }

    const salt = parts[3];
    // Salt must be valid hex, minimum 32 chars (16 bytes), max 128 chars (64 bytes)
    if (!isValidHex(salt, 32, 128)) {
      return invalidResult;
    }

    const hash = parts[4];
    // Derived key must be exactly 128 hex chars (64 bytes for SHA-512)
    if (!isValidHex(hash, 128, 128)) {
      return invalidResult;
    }

    return {
      format: 'versioned',
      algorithm,
      iterations,
      salt,
      hash,
    };
  }

  // 2. Legacy unversioned format: <salt>:<hash> (10,000 iterations PBKDF2-SHA512)
  if (trimmed.includes(':')) {
    const colonParts = trimmed.split(':');
    if (colonParts.length !== 2) {
      return invalidResult;
    }

    const [salt, hash] = colonParts;
    if (!isValidHex(salt, 32, 128) || !isValidHex(hash, 128, 128)) {
      return invalidResult;
    }

    return {
      format: 'legacy_unversioned',
      algorithm: DEFAULT_HASH_ALGORITHM,
      iterations: LEGACY_UNVERSIONED_ITERATIONS,
      salt,
      hash,
    };
  }

  // 3. Legacy demo code detection ('1234' or '2026')
  if (trimmed === '1234' || trimmed === '2026') {
    return {
      format: 'legacy_demo',
      algorithm: 'demo_plaintext',
      iterations: 0,
      salt: '',
      hash: trimmed,
    };
  }

  // Any other string is invalid
  return invalidResult;
}

/**
 * Asynchronously hashes a password using PBKDF2-HMAC-SHA512 and generates a self-describing hash string
 */
export async function hashPassword(
  password: string,
  iterations: number = TARGET_PBKDF2_ITERATIONS
): Promise<string> {
  if (typeof password !== 'string' || !password) {
    throw new Error('Password must be a non-empty string');
  }

  const safeIters = Math.min(Math.max(iterations, MIN_PBKDF2_ITERATIONS), MAX_PBKDF2_ITERATIONS);
  const salt = crypto.randomBytes(SALT_BYTE_LENGTH).toString('hex');
  const derivedKey = await pbkdf2Async(password, salt, safeIters, HASH_KEY_LENGTH, 'sha512');
  const hashHex = derivedKey.toString('hex');
  return `$${DEFAULT_HASH_ALGORITHM}$i=${safeIters}$${salt}$${hashHex}`;
}

/**
 * Synchronous hashing fallback for tests or scripts
 */
export function hashPasswordSync(
  password: string,
  iterations: number = TARGET_PBKDF2_ITERATIONS
): string {
  if (typeof password !== 'string' || !password) {
    throw new Error('Password must be a non-empty string');
  }

  const safeIters = Math.min(Math.max(iterations, MIN_PBKDF2_ITERATIONS), MAX_PBKDF2_ITERATIONS);
  const salt = crypto.randomBytes(SALT_BYTE_LENGTH).toString('hex');
  const derivedKey = crypto.pbkdf2Sync(password, salt, safeIters, HASH_KEY_LENGTH, 'sha512');
  const hashHex = derivedKey.toString('hex');
  return `$${DEFAULT_HASH_ALGORITHM}$i=${safeIters}$${salt}$${hashHex}`;
}

/**
 * Verifies password against any supported hash format safely.
 * Never throws exceptions.
 * Rejects invalid/malicious hashes without excessive CPU usage.
 * Rejects legacy demo codes (1234/2026) from permanent authentication.
 */
export async function verifyPassword(
  password: unknown,
  storedHash: unknown
): Promise<VerifyResult> {
  try {
    if (
      typeof password !== 'string' ||
      !password ||
      typeof storedHash !== 'string' ||
      !storedHash
    ) {
      return { valid: false, needsRehash: false, code: 'INVALID_INPUT' };
    }

    const parsed = parseStoredHash(storedHash);

    // 1. Rejected malformed or invalid formats
    if (parsed.format === 'invalid') {
      return { valid: false, needsRehash: false, code: 'INVALID_HASH_FORMAT' };
    }

    // 2. Legacy demo access codes ('1234' or '2026')
    // Crucial security fix: Never authenticate or rehash demo codes as valid credentials
    if (parsed.format === 'legacy_demo') {
      return {
        valid: false,
        needsRehash: false,
        isDemoCode: true,
        code: 'DEMO_PASSWORD_RETIRED',
      };
    }

    // 3. Legacy Unversioned Format (<salt>:<hash>, 10,000 iterations PBKDF2-SHA512)
    if (parsed.format === 'legacy_unversioned') {
      const derivedKey = await pbkdf2Async(
        password,
        parsed.salt,
        parsed.iterations,
        HASH_KEY_LENGTH,
        'sha512'
      );
      const valid = timingSafeEqualHex(derivedKey.toString('hex'), parsed.hash);
      return {
        valid,
        needsRehash: valid, // Upgrade to modern versioned 220,000-iteration format
        algorithm: parsed.algorithm,
        iterations: parsed.iterations,
      };
    }

    // 4. Versioned Self-Describing Format ($pbkdf2-sha512$i=...$salt$hash)
    if (parsed.format === 'versioned') {
      const derivedKey = await pbkdf2Async(
        password,
        parsed.salt,
        parsed.iterations,
        HASH_KEY_LENGTH,
        'sha512'
      );
      const valid = timingSafeEqualHex(derivedKey.toString('hex'), parsed.hash);

      const needsRehash =
        valid &&
        (parsed.iterations < TARGET_PBKDF2_ITERATIONS ||
          parsed.algorithm !== DEFAULT_HASH_ALGORITHM);

      return {
        valid,
        needsRehash,
        algorithm: parsed.algorithm,
        iterations: parsed.iterations,
      };
    }

    return { valid: false, needsRehash: false, code: 'UNRECOGNIZED_FORMAT' };
  } catch {
    return { valid: false, needsRehash: false, code: 'VERIFICATION_ERROR' };
  }
}

/**
 * Synchronous verification fallback for tests
 */
export function verifyPasswordSync(
  password: unknown,
  storedHash: unknown
): VerifyResult {
  try {
    if (
      typeof password !== 'string' ||
      !password ||
      typeof storedHash !== 'string' ||
      !storedHash
    ) {
      return { valid: false, needsRehash: false, code: 'INVALID_INPUT' };
    }

    const parsed = parseStoredHash(storedHash);

    if (parsed.format === 'invalid') {
      return { valid: false, needsRehash: false, code: 'INVALID_HASH_FORMAT' };
    }

    if (parsed.format === 'legacy_demo') {
      return {
        valid: false,
        needsRehash: false,
        isDemoCode: true,
        code: 'DEMO_PASSWORD_RETIRED',
      };
    }

    if (parsed.format === 'legacy_unversioned') {
      const derivedKey = crypto.pbkdf2Sync(
        password,
        parsed.salt,
        parsed.iterations,
        HASH_KEY_LENGTH,
        'sha512'
      );
      const valid = timingSafeEqualHex(derivedKey.toString('hex'), parsed.hash);
      return {
        valid,
        needsRehash: valid,
        algorithm: parsed.algorithm,
        iterations: parsed.iterations,
      };
    }

    if (parsed.format === 'versioned') {
      const derivedKey = crypto.pbkdf2Sync(
        password,
        parsed.salt,
        parsed.iterations,
        HASH_KEY_LENGTH,
        'sha512'
      );
      const valid = timingSafeEqualHex(derivedKey.toString('hex'), parsed.hash);
      const needsRehash =
        valid &&
        (parsed.iterations < TARGET_PBKDF2_ITERATIONS ||
          parsed.algorithm !== DEFAULT_HASH_ALGORITHM);

      return {
        valid,
        needsRehash,
        algorithm: parsed.algorithm,
        iterations: parsed.iterations,
      };
    }

    return { valid: false, needsRehash: false, code: 'UNRECOGNIZED_FORMAT' };
  } catch {
    return { valid: false, needsRehash: false, code: 'VERIFICATION_ERROR' };
  }
}
