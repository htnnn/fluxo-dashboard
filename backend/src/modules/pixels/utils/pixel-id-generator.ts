import { randomBytes } from 'crypto';

/**
 * Generates a unique pixel ID in format FP-XXXXXX
 * where X is an uppercase alphanumeric character
 */
export function generatePixelId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const bytes = randomBytes(6);
  let result = 'FP-';

  for (let i = 0; i < 6; i++) {
    result += chars[bytes[i] % chars.length];
  }

  return result;
}
