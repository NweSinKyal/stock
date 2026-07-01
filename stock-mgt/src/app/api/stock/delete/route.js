import { NextResponse } from "next/server";
import { StockService } from "@/services/stock.service";
export async function DELETE(request) {
  try {
    const stockService = new StockService(request);
    const { monthId, categoryId } = await request.json();
    if (!monthId || !categoryId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const result = await stockService.deleteStock(monthId, categoryId);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
