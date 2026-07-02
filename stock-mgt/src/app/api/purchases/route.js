import { NextResponse } from "next/server";
import * as purchaseService from "@/purchase.service";

async function getSessionUserId() {
  return 1; // Replace with runtime system logic setup (e.g., Auth.js / NextAuth session context)
}

export async function GET() {
  try {
    const data = await purchaseService.getAllPurchases();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}