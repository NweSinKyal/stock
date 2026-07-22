import {
  getAllPurchasesRepo,
} from "@/repositories/purchase.repo";
import { AppError } from "@/lib/errors";

export async function getAllPurchasesService() {
  try {
    const purchases = await getAllPurchasesRepo();
    const formattedPurchases = purchases.map((p) => ({
      id: String(p.id),
      monthly_stock_id: p.monthly_stock_id ? String(p.monthly_stock_id) : null,
      category_id: Number(p.category_id),
      categoryName: p.categoryName || "Unknown Category",
      purchase_date:
        p.purchase_date instanceof Date
          ? p.purchase_date.toISOString().split("T")[0]
          : String(p.purchase_date),
      quantity: Number(p.quantity),
      purchase_price: Number(p.purchase_price),
      net_price: Number(p.net_price),
      quantity_per_unit: Number(p.quantity_per_unit),
      unit_price: Number(p.unit_price),
      discount_amount: Number(p.discount_amount),
    }));

    return {
      success: true,
      data: formattedPurchases,
      message: "Purchases retrieved successfully",
    };
  } catch (error) {
    return {
      success: false,
      error: {
        code: "FETCH_ERROR",
        message: "Failed to retrieve purchases",
        details: error.message,
      },
    };
  }
}


