import { NextResponse } from "next/server";
import { monthService } from "@/services/stock.service";

export async function GET() {
  try {
    const rows = await monthService.getAllMonths();
    return NextResponse.json(rows);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return NextResponse.json(
      { message: error.message },
      { status: statusCode },
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const result = await monthService.createMonth(body);

    return NextResponse.json(
      { id: result.id, message: result.message },
      { status: 201 },
    );
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return NextResponse.json(
      { message: error.message, field: error.field },
      { status: statusCode },
    );
  }
}
