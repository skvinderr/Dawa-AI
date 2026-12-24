import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ success: true, store: null, cartItems: [], nudge: null });
}
