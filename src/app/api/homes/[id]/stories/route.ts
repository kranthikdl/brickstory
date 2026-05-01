import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";
import { insertStorySchema } from "@shared/schema";
import { getSession, checkAuth } from "@/lib/auth";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const stories = await storage.getStoriesByHome(id);
    return NextResponse.json(stories);
  } catch (error) {
    console.error("Error fetching stories:", error);
    return NextResponse.json({ message: "Failed to fetch stories" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    const authed = await checkAuth(session);
    if (!authed) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const userId = session.user!.claims["sub"] as string;
    const body = await request.json();
    const data = { ...body, homeId: id, userId };
    const parsed = insertStorySchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid story data", errors: parsed.error.errors }, { status: 400 });
    }
    const story = await storage.createStory(parsed.data);
    return NextResponse.json(story, { status: 201 });
  } catch (error) {
    console.error("Error creating story:", error);
    return NextResponse.json({ message: "Failed to create story" }, { status: 500 });
  }
}
