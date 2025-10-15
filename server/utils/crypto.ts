import crypto from 'crypto';

// Encryption algorithm and key
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const SALT_LENGTH = 64;
const TAG_LENGTH = 16;
const KEY_LENGTH = 32;

// Get encryption key from environment (in production, use proper secret management)
// For development, use a default key (NOT FOR PRODUCTION USE)
const ENCRYPTION_KEY = process.env.API_KEY_ENCRYPTION_SECRET || 
  'trndx-dev-encryption-key-change-in-production-32bytes';

/**
 * Derives a cryptographic key from the master key using PBKDF2
 */
function getKey(salt: Buffer): Buffer {
  return crypto.pbkdf2Sync(
    ENCRYPTION_KEY,
    salt,
    100000, // iterations
    KEY_LENGTH,
    'sha512'
  );
}

/**
 * Encrypts an API key using AES-256-GCM
 * Returns: base64 encoded string containing salt, IV, encrypted data, and auth tag
 */
export function encryptAPIKey(plaintext: string): string {
  // Generate random salt and IV
  const salt = crypto.randomBytes(SALT_LENGTH);
  const iv = crypto.randomBytes(IV_LENGTH);
  const key = getKey(salt);

  // Create cipher and encrypt
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final()
  ]);

  // Get authentication tag
  const tag = cipher.getAuthTag();

  // Combine salt + iv + encrypted + tag and encode as base64
  const result = Buffer.concat([salt, iv, tag, encrypted]);
  return result.toString('base64');
}

/**
 * Decrypts an encrypted API key
 * Returns: original plaintext API key
 */
export function decryptAPIKey(encrypted: string): string {
  const buffer = Buffer.from(encrypted, 'base64');

  // Extract components
  const salt = buffer.subarray(0, SALT_LENGTH);
  const iv = buffer.subarray(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const tag = buffer.subarray(SALT_LENGTH + IV_LENGTH, SALT_LENGTH + IV_LENGTH + TAG_LENGTH);
  const encryptedData = buffer.subarray(SALT_LENGTH + IV_LENGTH + TAG_LENGTH);

  // Derive key and create decipher
  const key = getKey(salt);
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  // Decrypt
  const decrypted = Buffer.concat([
    decipher.update(encryptedData),
    decipher.final()
  ]);

  return decrypted.toString('utf8');
}

/**
 * Masks an API key for display purposes
 * Shows first 4 and last 4 characters
 */
export function maskAPIKey(apiKey: string): string {
  if (apiKey.length <= 8) {
    return '****';
  }
  const start = apiKey.substring(0, 4);
  const end = apiKey.substring(apiKey.length - 4);
  return `${start}...${end}`;
}
