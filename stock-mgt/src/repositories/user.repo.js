import { executeQuery, query } from "@/lib/db";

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
export async function findById(id) {
  const rows = await executeQuery(
    "SELECT id, name, email, password FROM users WHERE id = ? AND deleted_at IS NULL",
    [id],
  );
  return rows[0];
}

export async function updatePassword(userId, hashedNewPassword) {
  await executeQuery("UPDATE users SET password = ? WHERE id = ?", [
    hashedNewPassword,
    userId,
  ]);
  return true;
}

export const userRepository = {
  findById,
  updatePassword,
};
