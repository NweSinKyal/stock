import { executeQuery } from "@/lib/db";

export async function getUserByEmailRepo(email) {
  const rows = await executeQuery(
    "SELECT * FROM users WHERE email = ? AND deleted_at is null",
    [email],
  );
  return rows[0];
}

export async function updateLastLoginRepo(email) {
  const result = await executeQuery(
    "UPDATE users SET last_login = NOW() WHERE email = ? AND deleted_at IS NULL",
    [email],
  );

  return result;
}
