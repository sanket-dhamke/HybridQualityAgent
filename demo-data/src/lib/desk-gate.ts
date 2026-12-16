import { timingSafeEqual } from "node:crypto";

const DESK_USER = "admin";

function expectedPassword(): string {
  const fromEnv = process.env.ADMIN_PASSWORD?.trim();
  return fromEnv ? fromEnv : "admin";
}

export function checkDeskLogin(username: string, password: string): boolean {
  if (username !== DESK_USER) return false;
  const expected = Buffer.from(expectedPassword());
  const given = Buffer.from(password);
  if (expected.length !== given.length) return false;
  return timingSafeEqual(expected, given);
}
