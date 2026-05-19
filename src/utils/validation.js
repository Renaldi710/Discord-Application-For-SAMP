/**
 * Validation rules that match the gamemode's Pawn functions.
 * All validation is synced with LEGACY.pwn / MODULE/DIALOG.pwn.
 */

/**
 * Validates UCP name.
 *
 * Gamemode: UCP names are VARCHAR(22) and used as player names.
 * Allowed: alphanumeric, 3-22 chars (no spaces, no underscores for UCP).
 */
function isValidUcpName(name) {
  return /^[a-zA-Z0-9]{3,22}$/.test(name);
}

/**
 * Validates password according to gamemode's IsValidPassword.
 *
 * Gamemode (Pawn):
 *   IsValidPassword -> A-Z, a-z, 0-9, _, [ ], ( )
 *   Length: 4-20 characters
 *
 * Source: MODULE/DIALOG.pwn line 72-77
 */
function isValidPassword(password) {
  return /^[A-Za-z0-9_\[\]\(\)]{4,20}$/.test(password);
}

/**
 * Validates character (player) name.
 *
 * Gamemode: IsValidRoleplayName
 *   Format: FirstName_LastName (e.g., Frank_Lucaslo)
 *   Max: 24 characters
 *   Must contain underscore, only letters and underscore.
 */
function isValidCharacterName(name) {
  return /^[a-zA-Z]+_[a-zA-Z]+$/.test(name) && name.length >= 3 && name.length <= 24;
}

/**
 * Validates 5-digit verification code.
 */
function isValidVerificationCode(code) {
  return /^\d{5}$/.test(code);
}

module.exports = {
  isValidUcpName,
  isValidPassword,
  isValidCharacterName,
  isValidVerificationCode
};
