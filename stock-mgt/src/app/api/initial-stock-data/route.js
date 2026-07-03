import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { AppError } from "@/lib/errors";

export async function GET() {
  try {
    const now = new Date();
    const currentYear = now.getFullYear(); // 2026
    const currentMonth = now.getMonth() + 1; // 6 (June)

    // 🌟 Calculate previous month variables dynamically
    const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1; // 5 (May)
    const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;

    // 1. Fetch all raw categories for your frontend tree-building process
    const categoryQuery = `
      SELECT id, name, parent_id 
      FROM category
      ORDER BY parent_id ASC, name ASC
    `;
    const [categories] = await pool.execute(categoryQuery);

    // 2. 🌟 Fetch structural record IDs for BOTH targeted months
    const [monthRows] = await pool.execute(
      `SELECT id, month, year FROM month 
       WHERE (month = ? AND year = ?) OR (month = ? AND year = ?)`,
      [currentMonth, currentYear, prevMonth, prevYear],
    );

    let products = [];

    if (monthRows.length > 0) {
      const monthIds = monthRows.map((m) => m.id);

      // Dynamic placeholder string creation (?, ?) for safe query injection
      const monthPlaceholders = monthIds.map(() => "?").join(",");

      // 3. 🌟 Fetch stock logs associated with BOTH months, matching category names
      const stockQuery = `
        SELECT 
          msd.id,
          msd.category_id,
          c.parent_id,
          c.name AS category_name,
          msd.opening_qty,
          msd.closing_qty,
          m.month AS ledger_month,
          m.year AS ledger_year
        FROM monthly_stock_data msd
        INNER JOIN category c ON msd.category_id = c.id
        INNER JOIN month m ON msd.month_id = m.id
        WHERE msd.month_id IN (${monthPlaceholders}) AND msd.deleted_at IS NULL
      `;
      const [stockRecords] = await pool.execute(stockQuery, monthIds);

      if (stockRecords.length > 0) {
        const stockIds = stockRecords.map((r) => r.id);
        const placeholders = stockIds.map(() => "?").join(",");

        const purchasesQuery = `
          SELECT 
            id,
            monthly_stock_id,
            purchase_date,
            quantity,
            purchase_price,
            discount_amount,
            quantity_per_unit,
            unit_price
          FROM purchases
          WHERE monthly_stock_id IN (${placeholders}) AND deleted_at IS NULL
        `;
        const [purchases] = await pool.execute(purchasesQuery, stockIds);

        // 5. Map flat child purchases back into their respective parent stock records
        products = stockRecords.map((stock) => ({
          ...stock,
          raw_purchases: purchases.filter(
            (p) => p.monthly_stock_id === stock.id,
          ),
        }));
      }
    }

    // Return structural datasets to power your dashboard rendering component
    return NextResponse.json({
      success: true,
      categories: categories,
      products: products, // 🌟 Now includes May and June rows for testing
    });
  } catch (error) {
    console.error("Initial Data Deep Fetch Mismatch Error:", error);

    if (error instanceof AppError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Failed to assemble dashboard layout matrices.",
      },
      { status: 500 },
    );
  }
}
