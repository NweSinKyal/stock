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

export async function getUsersRepo() {
  const rows = await executeQuery(
    "Select id,name,email,status,created_at from users where deleted_at is null",
  );
  return rows;
}

export async function createUserRepo({ name, email, password }) {
  const rows = await executeQuery(
    "Insert into users(name,email,password) values(?,?,?)",
    [name, email, password],
  );
  return rows.insertId;
}

export async function existingUserRepo(email) {
  const rows = await executeQuery(
    "Select * from users where email=? and is_deleted=0 and deleted_at is null",
    [email],
  );
  return rows[0] || null;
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
