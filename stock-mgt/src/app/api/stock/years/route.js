import { NextResponse } from "next/server";
import { StockService } from "@/services/stock.service";

export async function GET(request) {
  try {
    const stockService = new StockService(request);
    const years = await stockService.getYears();

    return NextResponse.json(years, { status: 200 });
  } catch (error) {
    console.error("Error in API route /api/stock/years:", error.message);
    return NextResponse.json(
      { error: "Failed to fetch stock years from backend database." },
      { status: 500 },
    );
  }
}
