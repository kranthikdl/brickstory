import { NextRequest, NextResponse } from "next/server";
import { getSession, handleOidcCallback } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const hostname = request.headers.get("host") || request.nextUrl.hostname;
    const session = await getSession();

    const codeVerifier = session.codeVerifier;
    const expectedState = session.state;

    if (!codeVerifier || !expectedState) {
      console.error("Missing codeVerifier or state in session");
      return NextResponse.redirect(new URL("/api/login", request.url));
    }

    const user = await handleOidcCallback(
      hostname,
      request.nextUrl,
      codeVerifier,
      expectedState
    );

    session.user = user;
    session.codeVerifier = undefined;
    session.state = undefined;
    await session.save();

    return NextResponse.redirect(new URL("/", request.url));
  } catch (error) {
    console.error("Callback error:", error);
    return NextResponse.redirect(new URL("/api/login", request.url));
  }
}
