import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const home = await storage.getHome(id);
    if (!home) {
      return NextResponse.json({ message: "Home not found" }, { status: 404 });
    }
    return NextResponse.json(home);
  } catch (error) {
    console.error("Error fetching home:", error);
    return NextResponse.json({ message: "Failed to fetch home" }, { status: 500 });
  }
}
