import { NextResponse } from "next/server";
import { storage } from "@/lib/storage";

export async function GET() {
  try {
    const styles = await storage.getAllHomeStyles();
    return NextResponse.json(styles);
  } catch (error) {
    console.error("Error fetching home styles:", error);
    return NextResponse.json({ message: "Failed to fetch home styles" }, { status: 500 });
  }
}
