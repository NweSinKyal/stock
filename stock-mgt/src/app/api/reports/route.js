import { getDateService } from "@/services/report-analytic.service";
import { NextResponse } from "next/server";

export async function GET() {
  const result = await getDateService();

  if (!result.success) {
    const status = result.error?.code === "INTERNAL_ERROR" ? 500 : 400;
    return NextResponse.json(result, { status: status });
  }

  return NextResponse.json(result, { status: 200 });
}
