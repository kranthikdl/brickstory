import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get("address");
    const city = searchParams.get("city");
    const state = searchParams.get("state");

    if (!address || !city || !state) {
      return NextResponse.json({ message: "Address, city, and state are required" }, { status: 400 });
    }

    const matches = await storage.fuzzyMatchAddress(address, city, state);
    return NextResponse.json(matches);
  } catch (error) {
    console.error("Error fuzzy matching:", error);
    return NextResponse.json([]);
  }
}
