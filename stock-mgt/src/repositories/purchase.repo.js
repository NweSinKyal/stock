import { executeQuery } from "@/lib/db";

export async function findAllActive() {
  const query = `
    SELECT p.*, c.name as categoryName 
    FROM purchases p
    JOIN category c ON p.category_id = c.id
    WHERE p.deleted_at IS NULL
    ORDER BY p.purchase_date DESC
  `;
  return await executeQuery(query);
}

export async function findCategories() {
  const query = `
    SELECT id, name, parent_id 
    FROM category 
    WHERE deleted_at IS NULL
  `;
  return await executeQuery(query);
}