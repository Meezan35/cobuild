import { hash, verify, argon2id } from 'argon2';

export function hashPassword(plain: string) {
  return hash(plain, { type: argon2id });
}

export function verifyPassword(hashed: string, plain: string) {
  return verify(hashed, plain);
}
