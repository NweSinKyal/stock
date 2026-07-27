import { NextResponse } from "next/server";
import {
  getAllMonthlyStockService
} from "@/services/category.service";

export async function GET() {
  try {
    const data = await getAllMonthlyStockService();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}