import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await params;
    const style = await storage.getHomeStyle(name);
    if (!style) {
      return NextResponse.json({ message: "Style not found" }, { status: 404 });
    }
    return NextResponse.json(style);
  } catch (error) {
    console.error("Error fetching home style:", error);
    return NextResponse.json({ message: "Failed to fetch home style" }, { status: 500 });
  }
}
