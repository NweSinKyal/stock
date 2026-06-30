import { NextResponse } from "next/server";
import { stockService } from "@/services/stock.service";

export async function PATCH(request) {
  try {
    const { monthId, categoryId } = await request.json();
    console.log("API received delete request for:", { monthId, categoryId });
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
