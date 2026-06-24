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
