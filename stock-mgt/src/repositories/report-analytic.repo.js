import { executeQuery } from "@/lib/db";

export async function getDateRepo() {
  return await executeQuery(
    `SELECT 
      MIN(year) AS minYear,
      MAX(year) AS maxYear,
      MIN(CASE WHEN year = (SELECT MIN(year) FROM month) THEN month END) AS minMonth,
      MAX(CASE WHEN year = (SELECT MAX(year) FROM month) THEN month END) AS maxMonth
    FROM month`,
  );
}

export async function getChartData(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);

  const startYear = start.getFullYear();
  const startMonth = start.getMonth() + 1;
  const endYear = end.getFullYear();
  const endMonth = end.getMonth() + 1;

  const query = `
        WITH date_bounds AS (
            SELECT 
                id AS month_id,
                month,
                year
            FROM month
            WHERE (year > ? OR (year = ? AND month >= ?)) 
              AND (year < ? OR (year = ? AND month <= ?))
        ),

        monthly_consumption AS (
            SELECT 
                month_id,
                category_id,
                SUM(
                    COALESCE(used_qty_1st_week, 0) + 
                    COALESCE(used_qty_2nd_week, 0) + 
                    COALESCE(used_qty_3rd_week, 0) + 
                    COALESCE(used_qty_4th_week, 0) + 
                    COALESCE(used_qty_5th_week, 0)
                ) AS total_used_qty
            FROM weekly_stock_check
            WHERE deleted_at IS NULL
              AND month_id IN (SELECT month_id FROM date_bounds)
            GROUP BY month_id, category_id
        ),

        monthly_purchases AS (
            SELECT 
                m.id AS month_id,
                p.category_id,
                SUM(p.quantity) AS total_purchased_qty,
                SUM(p.net_price) AS total_spending
            FROM purchases p
            INNER JOIN month m ON EXTRACT(MONTH FROM p.purchase_date) = m.month 
                               AND EXTRACT(YEAR FROM p.purchase_date) = m.year
            WHERE p.deleted_at IS NULL
              AND m.id IN (SELECT month_id FROM date_bounds)
            GROUP BY m.id, p.category_id
        ),

        active_categories AS (
            SELECT DISTINCT category_id 
            FROM (
                SELECT category_id FROM monthly_consumption
                UNION
                SELECT category_id FROM monthly_purchases
            ) AS active_cats
        )

        SELECT 
            db.year,
            db.month,
            c.id AS category_id,
            c.name AS category_name,
            
            -- Chart 1 (Consumption)
            COALESCE(mc.total_used_qty, 0) AS total_used_qty,
            
            -- Chart 2 & 4 (Spending & Quantities)
            COALESCE(mp.total_spending, 0.00) AS total_spending,
            COALESCE(mp.total_purchased_qty, 0) AS total_purchased_qty

        FROM category c
        INNER JOIN active_categories ac ON ac.category_id = c.id
        CROSS JOIN date_bounds db 
        LEFT JOIN monthly_consumption mc ON mc.category_id = c.id AND mc.month_id = db.month_id
        LEFT JOIN monthly_purchases mp ON mp.category_id = c.id AND mp.month_id = db.month_id
        WHERE c.deleted_at IS NULL 
          AND c.parent_id IS NOT NULL
        ORDER BY db.year ASC, db.month ASC, c.name ASC;
    `;

  try {
    const rows = await executeQuery(query, [
      startYear,
      startYear,
      startMonth,
      endYear,
      endYear,
      endMonth,
    ]);
    return rows;
  } catch (error) {
    console.error("Database error in getChartData:", error);
    throw error;
  }
}

export async function getRecentPurchasesRepo(limit = 5) {
  const safeLimit = parseInt(limit, 10) || 5;
  const query = `
  SELECT p.id,
  c.name AS categoryName,
  p.quantity,
  p.net_price,
  p.purchase_date
  FROM purchases p
  INNER JOIN category c ON p.category_id = c.id
  WHERE p.deleted_at IS NULL
  ORDER BY p.purchase_date DESC,p.id DESC
  LIMIT ${safeLimit};
  `;

  try {
    const rows = await executeQuery(query);
    return rows;
  } catch (error) {
    console.error("Database error in getRecentPurchasesRepo:", error);
    throw error;
  }
}
