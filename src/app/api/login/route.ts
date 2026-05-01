import { NextRequest, NextResponse } from "next/server";
import { getSession, createLoginUrl } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const hostname = request.headers.get("host") || request.nextUrl.hostname;
    const { url, codeVerifier, state } = await createLoginUrl(hostname);

    const session = await getSession();
    session.codeVerifier = codeVerifier;
    session.state = state;
    await session.save();

    return NextResponse.redirect(url);
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.redirect(new URL("/", request.url));
  }
}
