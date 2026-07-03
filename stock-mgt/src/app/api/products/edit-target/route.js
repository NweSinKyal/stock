import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { AppError } from "@/lib/errors";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const msdId = searchParams.get("msdId");
    const categoryId = searchParams.get("categoryId");

    if (!categoryId) {
      throw new AppError(
        "Category ID is strictly required.",
        400,
        "validation",
      );
    }

    if (!msdId) {
      throw new AppError(
        "Category ID is strictly required.",
        400,
        "validation",
      );
    }
    let stockRecord = null;

    const parsedMsdId = msdId ? Number(msdId) : 0;

    if (parsedMsdId > 0 && !isNaN(parsedMsdId)) {
      const [stockRows] = await pool.execute(
        `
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
        WHERE msd.id = ? AND msd.deleted_at IS NULL
        LIMIT 1
      `,
        [parsedMsdId],
      );

      if (stockRows && stockRows.length > 0) {
        stockRecord = stockRows[0];
      }
    }

    if (!stockRecord) {
      const [catRows] = await pool.execute(
        `
        SELECT id AS category_id, parent_id, name AS category_name 
        FROM category WHERE id = ? AND deleted_at is NULL
      `,
        [categoryId],
      );

      if (catRows.length === 0) {
        throw new AppError("Target category does not exist.", 404, "not_found");
      }

      stockRecord = {
        id: null,
        category_id: catRows[0].category_id,
        parent_id: catRows[0].parent_id,
        category_name: catRows[0].category_name,
        opening_qty: 0,
        closing_qty: 0,
        ledger_month: new Date().getMonth() + 1,
        ledger_year: new Date().getFullYear(),
      };
    }

    let purchasesQuery = "";
    let queryArgs = [];

    if (stockRecord.id) {
      purchasesQuery = `
        SELECT id, monthly_stock_id, category_id, purchase_date, quantity, purchase_price, 
               discount_price, quantity_per_unit, unit_price, discount_amount
        FROM purchases
        WHERE monthly_stock_id = ? AND deleted_at IS NULL
        ORDER BY purchase_date DESC, id ASC
      `;
      queryArgs = [stockRecord.id];
    } else {
      purchasesQuery = `
        SELECT id, monthly_stock_id, category_id, purchase_date, quantity, purchase_price, 
               discount_price, quantity_per_unit, unit_price, discount_amount
        FROM purchases
        WHERE category_id = ? AND monthly_stock_id IS NULL AND deleted_at IS NULL
        ORDER BY purchase_date DESC, id ASC
      `;
      queryArgs = [categoryId];
    }

    const [purchases] = await pool.execute(purchasesQuery, queryArgs);

    return NextResponse.json({
      success: true,
      product: {
        ...stockRecord,
        raw_purchases: purchases || [],
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to load item ledger context.",
      },
      { status: error.statusCode || 500 },
    );
  }
}
