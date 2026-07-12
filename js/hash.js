/**
 * Hashes a string using the SHA-256 algorithm via the browser's Web Crypto API.
 * This is async as the Web Crypto API operations are asynchronous.
 * 
 * @param {string} text - The plain text string to hash.
 * @returns {Promise<string>} The resulting SHA-256 hash in hexadecimal format.
 */
export async function hashPassword(text) {
  if (!text) return '';
  const msgUint8 = new TextEncoder().encode(text);                           // encode as (utf-8) Uint8Array
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);           // hash the message
  const hashArray = Array.from(new Uint8Array(hashBuffer));                     // convert buffer to byte array
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join(''); // convert bytes to hex string
  return hashHex;
}
