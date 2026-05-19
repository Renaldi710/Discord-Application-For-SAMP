const crypto = require('crypto');

/**
 * Hash password using the same method as SA-MP's SHA256_PassHash.
 *
 * Gamemode (Pawn):
 *   SHA256_PassHash(inputtext, salt, hashed_pass, 65);
 *
 * Which is: SHA256(password + salt) -> uppercase hex string (64 chars).
 */
function hashPassword(password, salt) {
  return crypto.createHash('sha256').update(password + salt).digest('hex').toUpperCase();
}

/**
 * Generate a random salt compatible with the gamemode.
 *
 * Gamemode (Pawn):
 *   for (new i = 0; i < 16; i++) pData[playerid][pSalt][i] = random(94) + 33;
 *
 * This produces 16 bytes of ASCII characters in range 33-126 (printable non-space).
 */
function generateSalt(length = 16) {
  const bytes = crypto.randomBytes(length);
  let salt = '';
  for (let i = 0; i < length; i++) {
    salt += String.fromCharCode((bytes[i] % 94) + 33);
  }
  return salt;
}

/**
 * Generate a random password.
 * Only uses characters allowed by the gamemode's IsValidPassword:
 * A-Z, a-z, 0-9, _, [ ], ( )
 */
function generatePassword(length = 12) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_[]()';
  let pass = '';
  const bytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    pass += chars[bytes[i] % chars.length];
  }
  return pass;
}

/**
 * Generate a unique 5-digit verification code.
 */
function generateVerificationCode() {
  return String(Math.floor(10000 + Math.random() * 90000));
}

module.exports = {
  hashPassword,
  generateSalt,
  generatePassword,
  generateVerificationCode
};
