import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || undefined;
    const state = searchParams.get("state") || undefined;
    const homeType = searchParams.get("homeType") || undefined;
    const homes = await storage.searchHomes(q, state, homeType);
    return NextResponse.json(homes);
  } catch (error) {
    console.error("Error searching homes:", error);
    return NextResponse.json({ message: "Failed to search homes" }, { status: 500 });
  }
}
