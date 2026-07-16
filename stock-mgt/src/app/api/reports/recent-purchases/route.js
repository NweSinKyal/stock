import { getRecentPurchasesService } from "@/services/report-analytic.service";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const result = await getRecentPurchasesService();

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { success: true, data: result.data },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "SERVER_ERROR", message: error.message },
      },
      { status: 500 },
    );
  }
}
