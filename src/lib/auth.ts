import * as oidcClient from "openid-client";
import { getIronSession, type IronSession } from "iron-session";
import { cookies } from "next/headers";
import { users } from "@shared/models/auth";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface SessionUser {
  claims: Record<string, unknown>;
  access_token?: string;
  refresh_token?: string;
  expires_at?: number;
}

export interface SessionData {
  user?: SessionUser;
  codeVerifier?: string;
  state?: string;
}

const SESSION_OPTIONS = {
  password: process.env.SESSION_SECRET || "fallback-secret-change-in-production-32chars",
  cookieName: "brickstory_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60,
  },
};

let oidcConfig: Awaited<ReturnType<typeof oidcClient.discovery>> | null = null;
let oidcConfigFetchedAt = 0;

async function getOidcConfig() {
  const now = Date.now();
  if (oidcConfig && now - oidcConfigFetchedAt < 3600 * 1000) {
    return oidcConfig;
  }
  oidcConfig = await oidcClient.discovery(
    new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
    process.env.REPL_ID!
  );
  oidcConfigFetchedAt = now;
  return oidcConfig;
}

export async function getSession(): Promise<IronSession<SessionData>> {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore as never, SESSION_OPTIONS);
}

export async function createLoginUrl(hostname: string): Promise<{ url: string; codeVerifier: string; state: string }> {
  const config = await getOidcConfig();

  const codeVerifier = oidcClient.randomPKCECodeVerifier();
  const codeChallenge = await oidcClient.calculatePKCECodeChallenge(codeVerifier);
  const state = oidcClient.randomState();

  const authUrl = oidcClient.buildAuthorizationUrl(config, {
    redirect_uri: `https://${hostname}/api/callback`,
    scope: "openid email profile offline_access",
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
    state,
    prompt: "login consent",
  });

  return { url: authUrl.href, codeVerifier, state };
}

export async function handleOidcCallback(
  hostname: string,
  currentUrl: URL,
  codeVerifier: string,
  expectedState: string
): Promise<SessionUser> {
  const config = await getOidcConfig();

  const tokens = await oidcClient.authorizationCodeGrant(config, currentUrl, {
    pkceCodeVerifier: codeVerifier,
    expectedState,
    redirectUri: `https://${hostname}/api/callback`,
  });

  const claims = tokens.claims()!;

  await upsertUser(claims);

  return {
    claims: claims as Record<string, unknown>,
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token as string | undefined,
    expires_at: claims.exp as number | undefined,
  };
}

async function upsertUser(claims: Record<string, unknown>) {
  await db
    .insert(users)
    .values({
      id: claims["sub"] as string,
      email: claims["email"] as string | undefined,
      firstName: claims["first_name"] as string | undefined,
      lastName: claims["last_name"] as string | undefined,
      profileImageUrl: claims["profile_image_url"] as string | undefined,
    })
    .onConflictDoUpdate({
      target: users.id,
      set: {
        email: claims["email"] as string | undefined,
        firstName: claims["first_name"] as string | undefined,
        lastName: claims["last_name"] as string | undefined,
        profileImageUrl: claims["profile_image_url"] as string | undefined,
        updatedAt: new Date(),
      },
    });
}

export async function getLogoutUrl(hostname: string): Promise<string> {
  const config = await getOidcConfig();
  return oidcClient.buildEndSessionUrl(config, {
    client_id: process.env.REPL_ID!,
    post_logout_redirect_uri: `https://${hostname}`,
  }).href;
}

export async function checkAuth(session: SessionData): Promise<boolean> {
  if (!session.user || !session.user.expires_at) return false;
  const now = Math.floor(Date.now() / 1000);
  return now <= session.user.expires_at;
}

export async function getCurrentUser(session: SessionData) {
  if (!session.user) return null;
  const userId = session.user.claims["sub"] as string;
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  return user || null;
}
