import { timingSafeEqual } from "node:crypto";

const DESK_USER = "admin";

function expectedPassword(): string | null {
  const fromEnv = process.env.ADMIN_PASSWORD?.trim();
  return fromEnv ? fromEnv : null;
}

export function checkDeskLogin(username: string, password: string): boolean {
  const expected = expectedPassword();
  if (!expected) return false;
  if (username !== DESK_USER) return false;
  const wanted = Buffer.from(expected);
  const given = Buffer.from(password);
  if (wanted.length !== given.length) return false;
  return timingSafeEqual(wanted, given);
}
