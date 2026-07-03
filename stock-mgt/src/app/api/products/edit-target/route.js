// src/app/api/products/edit-target/route.js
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

    // Parse to an actual number base safely
    const parsedMsdId = msdId ? Number(msdId) : 0;
    const parsedCategoryId = categoryId ? Number(categoryId) : 0;

    console.log("Parsed Parameters Checking:", {
      parsedMsdId,
      parsedCategoryId,
    });

    // 🌟 Check using real numeric values instead of fragile string comparisons
    if (parsedMsdId > 0 && !isNaN(parsedMsdId)) {
      console.log("Executing SQL query for stock record ID:", parsedMsdId);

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
        [parsedMsdId], // 🌟 Pass the pure numeric value here
      );

      console.log("Raw Database Rows Result:", stockRows);

      if (stockRows && stockRows.length > 0) {
        console.log("Successfully matched stock record in DB!");
        stockRecord = stockRows[0];
      } else {
        console.log(
          `Warning: Query ran but zero records found in DB matching msd.id = ${parsedMsdId}`,
        );
      }
    }

    // If no monthly stock log row exists yet, fallback to pulling raw category details
    if (!stockRecord) {
      const [catRows] = await pool.execute(
        `
        SELECT id AS category_id, parent_id, name AS category_name 
        FROM category WHERE id = ?
      `,
        [categoryId],
      );

      if (catRows.length === 0) {
        throw new AppError("Target category does not exist.", 404, "not_found");
      }

      stockRecord = {
        id: null, // No monthly stock entry yet
        category_id: catRows[0].category_id,
        parent_id: catRows[0].parent_id,
        category_name: catRows[0].category_name,
        opening_qty: 0,
        closing_qty: 0,
        ledger_month: new Date().getMonth() + 1,
        ledger_year: new Date().getFullYear(),
      };
    }

    // 2. Fetch all child purchases linked via monthly_stock_id OR category_id fallback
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
    console.error("Edit target fetch failed:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to load item ledger context.",
      },
      { status: error.statusCode || 500 },
    );
  }
}
