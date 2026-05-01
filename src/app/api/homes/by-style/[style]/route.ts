import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ style: string }> }
) {
  try {
    const { style } = await params;
    const homes = await storage.getHomesByStyle(style);
    return NextResponse.json(homes);
  } catch (error) {
    console.error("Error fetching homes by style:", error);
    return NextResponse.json({ message: "Failed to fetch homes by style" }, { status: 500 });
  }
}
