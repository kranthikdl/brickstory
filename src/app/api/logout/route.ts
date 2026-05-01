import { NextRequest, NextResponse } from "next/server";
import { getSession, getLogoutUrl } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const hostname = request.headers.get("host") || request.nextUrl.hostname;
    const session = await getSession();
    const logoutUrl = await getLogoutUrl(hostname);

    session.user = undefined;
    await session.save();

    return NextResponse.redirect(logoutUrl);
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.redirect(new URL("/", request.url));
  }
}
