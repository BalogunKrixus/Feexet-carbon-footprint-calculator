import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const newToken = (bytes = 32) => randomBytes(bytes).toString("base64url");
const derive = (password: string, salt: Buffer) => new Promise<Buffer>((ok, bad) => scrypt(password.normalize("NFKC"), salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? bad(e) : ok(k))));

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("base64")}.${(await derive(password, salt)).toString("base64")}`;
}
export async function checkPassword(password: string, stored: string): Promise<boolean> {
  const [salt, key] = stored.split(".").map((x) => Buffer.from(x, "base64"));
  return timingSafeEqual(await derive(password, salt), key);
}
export const sameSecret = (a: string, b: string) => timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)));

/** An address we can count but not read back. It changes every day. */
export const blurIp = (ip: string) => createHmac("sha256", process.env.DATABASE_URL ?? "local").update(`${new Date().toISOString().slice(0, 10)}|${ip}`).digest("hex").slice(0, 32);
