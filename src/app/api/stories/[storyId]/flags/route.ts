import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";
import { insertFlagSchema } from "@shared/schema";
import { getSession } from "@/lib/auth";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ storyId: string }> }
) {
  try {
    const { storyId } = await params;
    const session = await getSession();
    const userId = session.user?.claims["sub"] as string | undefined;
    const body = await request.json();
    const data = { ...body, storyId, userId: userId || null };
    const parsed = insertFlagSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid flag data", errors: parsed.error.errors }, { status: 400 });
    }
    const flag = await storage.createFlag(parsed.data);
    return NextResponse.json({ message: "Flag submitted successfully", flag }, { status: 201 });
  } catch (error) {
    console.error("Error creating flag:", error);
    return NextResponse.json({ message: "Failed to submit flag" }, { status: 500 });
  }
}
