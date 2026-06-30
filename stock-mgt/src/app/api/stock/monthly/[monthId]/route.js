import { NextResponse } from "next/server";
import {
  getStockReportByMonth,
  deleteMonthlyStockProduct,
} from "@/services/stock.service";
import { AppError } from "@/lib/errors";

export async function GET(request, { params }) {
  try {
    const { monthId } = await params;

    if (!monthId) {
      throw new AppError("Month ID is required.", 400, "monthId");
    }

    const products = await getStockReportByMonth(monthId);

    return NextResponse.json({ products }, { status: 200 });
  } catch (error) {
    if (error instanceof AppError) {
      const errorField = error.field || "global";
      return NextResponse.json(
        {
          errors: {
            [errorField]: { _errors: [error.message] },
          },
        },
        { status: error.statusCode || 400 },
      );
    }

    return NextResponse.json(
      {
        errors: {
          global: {
            _errors: [
              error.message || "Failed to retrieve monthly stock data.",
            ],
          },
        },
      },
      { status: 500 },
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    // URL ထဲက [monthId] နေရာမှာ တွဲပို့လိုက်တဲ့ Product Item ရဲ့ ID ကို ဖတ်ယူခြင်း
    const { monthId: productId } = await params;

    if (!productId) {
      throw new AppError("Product Stock ID is required.", 400, "productId");
    }

    // Service အလွှာရှိ deleteMonthlyStockProduct သို့ လှမ်းပို့၍ ဖျက်ခိုင်းခြင်း
    await deleteMonthlyStockProduct(productId);

    return NextResponse.json(
      { success: true, message: "Product deleted successfully." },
      { status: 200 },
    );
  } catch (error) {
    // သင့် Project ရဲ့ Error Handling Standard အတိုင်း ပြန်ပြင်ထားပါတယ်
    if (error instanceof AppError) {
      const errorField = error.field || "global";
      return NextResponse.json(
        {
          errors: {
            [errorField]: { _errors: [error.message] },
          },
        },
        { status: error.statusCode || 400 },
      );
    }

    return NextResponse.json(
      {
        errors: {
          global: {
            _errors: [error.message || "Failed to delete product."],
          },
        },
      },
      { status: 500 },
    );
  }
}
