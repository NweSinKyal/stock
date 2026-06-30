import { executeQuery } from "@/lib/db";

export const stockRepository = {
  async getStockYear() {
    const rows = await executeQuery(
      `SELECT DISTINCT year FROM month ORDER BY year DESC`,
    );
    return rows.map((row) => row.year);
  },

  async getMonthByYear(year) {
    const rows = await executeQuery(
      `SELECT id,month FROM month WHERE year=? ORDER BY month ASC`,
      [year],
    );
    return rows;
  },

  async getMonthDataById(monthId) {
    const rows = await executeQuery(
      `SELECT id,year,month FROM month WHERE id=? LIMIT 1`,
      [monthId],
    );
    return rows[0] || null;
  },

  async getCategory() {
    const rows = await executeQuery(
      `SELECT parent.id AS parent_id,
      parent.name AS parent_category,
      child.id AS sub_category_id,
      child.name AS sub_category 
      FROM category parent 
      INNER JOIN category child ON child.parent_id = parent.id
      WHERE parent.parent_id IS NULL
      AND parent.deleted_at IS NULL
      AND child.deleted_at IS NULL`,
    );
    return rows;
  },

  async getPurchases(year, month) {
    const rows = await executeQuery(
      `SELECT id,category_id,purchase_date,quantity,purchase_price
      FROM purchases
      WHERE YEAR(purchase_date) = ?
      AND MONTH(purchase_date)=?
      ORDER BY purchase_date ASC`,
      [year, month],
    );
    return rows;
  },

  async getWeeklyUse(monthId) {
    const rows = await executeQuery(
      `SELECT 
            category_id AS sub_category_id,
            used_qty_1st_week,
            used_qty_2nd_week,
            used_qty_3rd_week,
            used_qty_4th_week,
            used_qty_5th_week
         FROM weekly_stock_check
         WHERE month_id = ? AND deleted_at IS NULL`,
      [monthId],
    );
    return rows;
  },

  async getMonthlyStockRecords(monthId) {
    const rows = await executeQuery(
      `SELECT category_id AS sub_category_id, opening_qty, closing_qty
         FROM monthly_stock_data
         WHERE month_id = ? AND deleted_at IS NULL`,
      [monthId],
    );
    return rows;
  },

  async getClosingQty(year, month, categoryId) {
    const rows = await executeQuery(
      `SELECT msd.closing_qty 
         FROM monthly_stock_data msd
         INNER JOIN month m ON msd.month_id = m.id
         WHERE m.year = ? AND m.month = ? AND msd.category_id = ? AND msd.deleted_at IS NULL 
         LIMIT 1`,
      [year, month, categoryId],
    );
    return rows[0] ? rows[0].closing_qty : 0;
  },
};
