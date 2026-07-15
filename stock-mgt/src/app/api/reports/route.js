import {
  getDateService,
  getReportAnalyticsService,
} from "@/services/report-analytic.service";
import { NextResponse } from "next/server";
import { success } from "zod";

export async function GET() {
  const result = await getDateService();

  if (!result.success) {
    const status = result.error.code === "INTERNAL_ERROR" || 500;
    return NextResponse.json(result, { status: status });
  }

  return NextResponse.json(result, { status: 200 });
}

export async function POST(request) {
  try {
    const { startDate, endDate } = await request.json();

    if (!startDate || !endDate) {
      return NextResponse.json(
        { success: false, error: "Both startDate and endDate are required" },
        { status: 400 },
      );
    }

    const result = await getReportAnalyticsService(startDate, endDate);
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
