import { NextResponse } from "next/server";
import {
  getStockComparisonReport,
  getAvailableYearsLayout,
} from "@/services/compare-stock.service";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const startYear = searchParams.get("startYear");
  const startMonth = searchParams.get("startMonth");
  const endYear = searchParams.get("endYear");
  const endMonth = searchParams.get("endMonth");

  try {
    // If  parameters are missing, pass down complete layout defaults
    if (!startYear || !startMonth || !endYear || !endMonth) {
      const fallbackLayout = await getAvailableYearsLayout();
      return NextResponse.json(fallbackLayout);
    }

    const reportData = await getStockComparisonReport(
      startYear,
      startMonth,
      endYear,
      endMonth,
    );

    return NextResponse.json(reportData);
  } catch (error) {
    console.error("Route Handler Error:", error);
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}
