import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";
import { insertHomeSchema } from "@shared/schema";
import { getSession, checkAuth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    const authed = await checkAuth(session);
    if (!authed) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const userId = session.user!.claims["sub"] as string;
    const homes = await storage.getHomesByUser(userId);
    return NextResponse.json(homes);
  } catch (error) {
    console.error("Error fetching user homes:", error);
    return NextResponse.json({ message: "Failed to fetch your homes" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    const authed = await checkAuth(session);
    if (!authed) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const userId = session.user!.claims["sub"] as string;
    const body = await request.json();
    const data = { ...body, userId };
    const parsed = insertHomeSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid home data", errors: parsed.error.errors }, { status: 400 });
    }
    const home = await storage.createHome(parsed.data);
    return NextResponse.json(home, { status: 201 });
  } catch (error) {
    console.error("Error creating home:", error);
    return NextResponse.json({ message: "Failed to create home" }, { status: 500 });
  }
}
