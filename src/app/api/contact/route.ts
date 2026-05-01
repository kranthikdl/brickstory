import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";
import { insertContactSchema } from "@shared/schema";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = insertContactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid contact data", errors: parsed.error.errors }, { status: 400 });
    }
    await storage.createContact(parsed.data);
    return NextResponse.json({ message: "Message sent successfully" }, { status: 201 });
  } catch (error) {
    console.error("Error creating contact message:", error);
    return NextResponse.json({ message: "Failed to send message" }, { status: 500 });
  }
}
