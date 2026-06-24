import { executeQuery } from "@/lib/db";

export async function getCategoryByIdRepo(id) {
  const rows = await executeQuery(
    "SELECT * FROM category WHERE id = ? AND deleted_at IS NULL",
    [id],
  );
  return rows[0] || null;
}

export async function getCategoryByNameRepo(name) {
    const rows = await executeQuery("SELECT * FROM category WHERE name = ? AND deleted_at IS NULL", [name])
    return rows[0] || null;
}

export async function createCategoryRepo(data) {
  const result = await executeQuery(
    `INSERT INTO category (name, parent_id, minimum_threshold, remark) 
     VALUES (?, ?, ?, ?)`,
    [
      data.name,
      data.parent_id || null,
      data.minimum_threshold ?? 0,
      data.remark || null,
    ],
  );
  return result;
}

export async function getAllCategoriesRepo() {
  const rows = await executeQuery(
    "SELECT * FROM category WHERE deleted_at IS NULL ORDER BY created_at DESC",
  );
  return rows;
}
