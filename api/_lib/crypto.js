import { scrypt, randomBytes, randomInt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';

const kdf = promisify(scrypt);
const OPTS = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(pw) {
  const salt = randomBytes(16);
  return 's1$' + salt.toString('base64url') + '$' + (await kdf(pw, salt, 32, OPTS)).toString('base64url');
}
export async function checkPassword(pw, stored) {
  // No account: do the same work anyway, so timing does not reveal which emails exist.
  const [, salt, key] = (stored || 's1$AAAAAAAAAAAAAAAAAAAAAA$' + 'A'.repeat(43)).split('$');
  const got = await kdf(pw, Buffer.from(salt, 'base64url'), 32, OPTS);
  return timingSafeEqual(got, Buffer.from(key, 'base64url')) && !!stored;
}
export const sha = (t) => createHash('sha256').update(String(t)).digest('hex');
export const newToken = () => randomBytes(32).toString('base64url');
export const newCode = () => String(randomInt(0, 1000000)).padStart(6, '0');
