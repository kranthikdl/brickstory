import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";
import { identifyHomeStyle } from "@/lib/house-scan";

export async function POST(request: NextRequest) {
  try {
    const { image } = await request.json();
    if (!image) {
      return NextResponse.json({ message: "Image data is required" }, { status: 400 });
    }
    const scanResult = await identifyHomeStyle(image);
    const styleInfo = await storage.getHomeStyle(scanResult.style);
    const similarHomes = await storage.getHomesByStyle(scanResult.style);
    return NextResponse.json({
      ...scanResult,
      styleInfo: styleInfo || null,
      similarHomes: similarHomes.slice(0, 10),
    });
  } catch (error) {
    console.error("Error scanning house:", error);
    return NextResponse.json({ message: "Failed to analyze the image. Please try again." }, { status: 500 });
  }
}
