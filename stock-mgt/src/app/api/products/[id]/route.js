import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { AppError } from "@/lib/errors";

export async function GET(request, { params }) {
  console.log("request", request);
  try {
    const stockId = parseInt(params.id);
    if (!stockId || isNaN(stockId)) {
      throw new AppError(
        "Invalid or missing stock record identifier.",
        400,
        "validation",
      );
    }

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
      WHERE msd.id = ? AND msd.deleted_at IS NULL
      LIMIT 1
    `;
    const [stockRows] = await pool.execute(stockQuery, [stockId]);

    if (stockRows.length === 0) {
      throw new AppError(
        "Requested product stock record was not found or has been deleted.",
        404,
        "not_found",
      );
    }

    const stockRecord = stockRows[0];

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
      WHERE monthly_stock_id = ? AND deleted_at IS NULL
      ORDER BY purchase_date DESC, id ASC
    `;
    const [purchases] = await pool.execute(purchasesQuery, [stockId]);

    const productPayload = {
      ...stockRecord,
      raw_purchases: purchases || [],
    };

    return NextResponse.json({
      success: true,
      product: productPayload,
    });
  } catch (error) {
    console.error("Single Product Fetch Operation Failed:", error);

    if (error instanceof AppError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Internal system error pulling individual ledger records.",
      },
      { status: 500 },
    );
  }
}
