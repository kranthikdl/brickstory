import { NextResponse } from "next/server";
import { storage } from "@/lib/storage";

export async function GET() {
  try {
    const homes = await storage.getFeaturedHomes();
    return NextResponse.json(homes);
  } catch (error) {
    console.error("Error fetching featured homes:", error);
    return NextResponse.json({ message: "Failed to fetch featured homes" }, { status: 500 });
  }
}
