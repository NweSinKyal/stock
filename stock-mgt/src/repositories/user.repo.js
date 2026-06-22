import { executeQuery } from "@/lib/db";

export async function getUserByEmailRepo(email) {
  const rows = await executeQuery(
    "SELECT * FROM users WHERE email = ? AND deleted_at is null",
    [email],
  );
  return rows[0];
}
