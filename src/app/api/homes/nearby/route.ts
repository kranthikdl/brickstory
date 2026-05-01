import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = searchParams.get("lat");
    const lng = searchParams.get("lng");
    const radius = searchParams.get("radius");

    if (!lat || !lng) {
      return NextResponse.json({ message: "lat and lng are required" }, { status: 400 });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    if (isNaN(latitude) || isNaN(longitude)) {
      return NextResponse.json({ message: "Invalid lat/lng values" }, { status: 400 });
    }

    const radiusMiles = radius ? parseFloat(radius) : 500;
    const homes = await storage.getHomesNearby(latitude, longitude, radiusMiles);
    return NextResponse.json(homes);
  } catch (error) {
    console.error("Error fetching nearby homes:", error);
    return NextResponse.json({ message: "Failed to fetch nearby homes" }, { status: 500 });
  }
}
