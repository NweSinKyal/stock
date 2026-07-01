import { NextResponse } from "next/server";
import { StockService } from "@/services/stock.service";

export async function GET(request) {
  try {
    const year = request.nextUrl.searchParams.get("year");

    if (!year) {
      return NextResponse.json(
        { error: "Year parameter is required." },
        { status: 400 },
      );
    }

    const stockService = new StockService(request);
    const months = await stockService.getMonths(year);

    return NextResponse.json(months, { status: 200 });
  } catch (error) {
    console.error("CRASH DETECTED HERE:", error.stack);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
