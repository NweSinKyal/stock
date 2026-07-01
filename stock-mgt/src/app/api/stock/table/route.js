import { NextResponse } from "next/server";
import { StockService } from "@/services/stock.service";

export async function GET(request) {
  try {
    const monthIdStr = request.nextUrl.searchParams.get("monthId");

    if (!monthIdStr) {
      return NextResponse.json(
        { error: "Month ID parameter is required." },
        { status: 400 },
      );
    }

    const currentMonthId = parseInt(monthIdStr, 10);

    const stockService = new StockService(request);
    const tableData = await stockService.getMonthlyStockTable(currentMonthId);

    return NextResponse.json(
      {
        targetYear: tableData.targetYear,
        targetMonth: tableData.targetMonth,
        permissions: tableData.permissions,
        tableData: tableData.tableData,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error in API route /api/stock/table:", error.message);
    return NextResponse.json(
      { error: "Failed to assemble monthly stock table records." },
      { status: 500 },
    );
  }
}
