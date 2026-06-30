// 🎯 app/api/stock/monthly/[monthId]/delete/route.js
import { NextResponse } from "next/server";
import { deleteMonthlyStockProduct } from "@/services/stock.service"; // 💡 Service ကို Import လုပ်ပါ
import { AppError } from "@/lib/errors";

export async function DELETE(request, { params }) {
  try {
    // Next.js 14/15 အရ params ကို await အရင်လုပ်ပါ
    const { monthId } = await params;

    if (!monthId) {
      return NextResponse.json(
        { error: "Monthly Stock ID is required." },
        { status: 400 },
      );
    }

    // 🚀 တကယ့်အလုပ်ကို စစ်ဆေးချက် Logic တွေရှိတဲ့ Service ဆီ လွှဲပေးလိုက်ခြင်း
    await deleteMonthlyStockProduct(monthId);

    return NextResponse.json(
      { success: true, message: "Product soft-deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Delete API Error:", error);

    // သင့် Project ရဲ့ Error Class သုံးထားရင် ၎င်း Message အတိုင်း Frontend ကို ပြန်ပေးမည်
    if (error instanceof AppError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode || 400 },
      );
    }

    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}
