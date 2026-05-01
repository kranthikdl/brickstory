import { NextResponse } from "next/server";
import { getSession, checkAuth, getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    const authed = await checkAuth(session);

    if (!authed) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const user = await getCurrentUser(session);
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    return NextResponse.json({ message: "Failed to fetch user" }, { status: 500 });
  }
}
