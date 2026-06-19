import { executeQuery } from "@/lib/db";

export async function findUserByEmail(email) {
  try {
    const query = "SELECT * FROM users WHERE email = ? AND status = 1";
    const users = await executeQuery(query, [email]);

    if (!users || users.length === 0) {
      return null;
    }

    return users[0];
  } catch (error) {
    throw error;
  }
}
