import { NextResponse } from "next/server";
import { storage } from "@/lib/storage";
import { seedDatabase } from "@/lib/seed";

let seeded = false;
async function ensureSeeded() {
  if (!seeded) {
    await seedDatabase();
    seeded = true;
  }
}

export async function GET() {
  try {
    await ensureSeeded();
    const homes = await storage.getHomes();
    return NextResponse.json(homes);
  } catch (error) {
    console.error("Error fetching homes:", error);
    return NextResponse.json({ message: "Failed to fetch homes" }, { status: 500 });
  }
}
