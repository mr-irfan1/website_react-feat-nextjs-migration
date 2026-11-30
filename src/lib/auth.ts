import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { UserRole } from "@/models";

export const COOKIE_NAME = "rasor_session_token";
export const SESSION_COOKIE_NAME = COOKIE_NAME;

export async function ensureCloudflareEnv(): Promise<void> {
  if (process.env.JWT_SECRET && process.env.MONGODB_URI) return;
  try {
    const cfModuleName = "cloudflare:workers";
    const cf = (await import(/* @vite-ignore */ cfModuleName)) as {
      env?: Record<string, unknown>;
    };
    if (cf?.env) {
      for (const [k, v] of Object.entries(cf.env)) {
        if (typeof v === "string" && !process.env[k]) {
          process.env[k] = v;
        }
      }
    }
  } catch {
    // Not running inside Cloudflare Workers
  }
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === "production" && !secret) {
    throw new Error(
      "CRITICAL SECURITY CONFIGURATION ERROR: The JWT_SECRET environment variable is missing in production!"
    );
  }
  return secret || "rasor-default-dev-secret-change-in-prod";
}

function toBase64Url(input: Buffer | string): string {
  const buf = typeof input === "string" ? Buffer.from(input, "utf8") : input;
  return buf.toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function fromBase64Url(segment: string): Buffer {
  const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  return Buffer.from(padded, "base64");
}

function signHs256Jwt(payload: Record<string, unknown>, secret: string, expiresInSeconds: number): string {
  const now = Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = toBase64Url(JSON.stringify({ ...payload, iat: now, exp: now + expiresInSeconds }));
  const signingInput = `${header}.${body}`;
  const sig = toBase64Url(createHmac("sha256", secret).update(signingInput).digest());
  return `${signingInput}.${sig}`;
}

function verifyHs256Jwt<T>(token: string, secret: string): T {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Invalid JWT format");
  const [headerSeg, payloadSeg, sigSeg] = parts;
  const signingInput = `${headerSeg}.${payloadSeg}`;
  const expectedSig = createHmac("sha256", secret).update(signingInput).digest();
  const actualSig = fromBase64Url(sigSeg);
  if (expectedSig.length !== actualSig.length || !timingSafeEqual(expectedSig, actualSig)) {
    throw new Error("Invalid JWT signature");
  }
  const payload = JSON.parse(fromBase64Url(payloadSeg).toString("utf8")) as T & { exp?: number };
  if (typeof payload.exp === "number" && payload.exp <= Math.floor(Date.now() / 1000)) {
    throw new Error("JWT expired");
  }
  return payload;
}

export interface SessionUser {
  userId: string;
  uid: string;
  email: string;
  name: string;
  displayName: string;
  photoURL: string | null;
  role: UserRole;
  tokenVersion?: number;
}

export const ALLOWED_IITM_EMAIL_DOMAINS = [
  "@study.iitm.ac.in",
  "@ds.study.iitm.ac.in",
  "@es.study.iitm.ac.in",
];

export function isAllowedIITMEmail(targetEmailAddress?: string | null): boolean {
  if (!targetEmailAddress || typeof targetEmailAddress !== "string") return false;
  const normalizedEmail = targetEmailAddress.trim().toLowerCase();
  return ALLOWED_IITM_EMAIL_DOMAINS.some((allowedDomain) =>
    normalizedEmail.endsWith(allowedDomain)
  );
}

export const DEFAULT_ADMIN_ROLES: string[] = ["rnd", "pr", "webops", "master_admin"];

export function isAdminRole(userRole?: string | null): boolean {
  if (!userRole || typeof userRole !== "string") return false;
  return DEFAULT_ADMIN_ROLES.includes(userRole);
}

export function issueSessionToken(userProfile: {
  userId?: string;
  uid?: string;
  email: string;
  name: string;
  photoURL?: string | null;
  role: UserRole;
  tokenVersion?: number;
}): string {
  const resolvedUserId = userProfile.userId || userProfile.uid || "";
  const resolvedFirebaseUid = userProfile.uid || userProfile.userId || "";
  const resolvedTokenVersion = userProfile.tokenVersion ?? 0;

  return signHs256Jwt(
    {
      sub: resolvedUserId,
      uid: resolvedFirebaseUid,
      email: userProfile.email,
      name: userProfile.name,
      displayName: userProfile.name,
      photoURL: userProfile.photoURL || null,
      role: userProfile.role,
      tokenVersion: resolvedTokenVersion,
    },
    getJwtSecret(),
    7 * 24 * 60 * 60
  );
}

export function attachSessionCookie(
  response: NextResponse,
  sessionToken: string
): NextResponse {
  response.cookies.set(COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
  return response;
}

export function clearSessionCookie(response: NextResponse): NextResponse {
  response.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

const FIREBASE_JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

let cachedJwks: { keys: JsonWebKey[]; expiresAt: number } | null = null;

function base64UrlToUint8Array(input: string): Uint8Array {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeBase64UrlJson<T>(segment: string): T {
  const bytes = base64UrlToUint8Array(segment);
  const text = new TextDecoder().decode(bytes);
  return JSON.parse(text) as T;
}

async function getFirebasePublicKeys(): Promise<JsonWebKey[]> {
  const now = Date.now();
  if (cachedJwks && cachedJwks.expiresAt > now) {
    return cachedJwks.keys;
  }
  const res = await fetch(FIREBASE_JWKS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase JWKS: ${res.status}`);
  }
  const cacheControl = res.headers.get("cache-control") || "";
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeSeconds = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  const data = (await res.json()) as { keys?: JsonWebKey[] };
  const keys = Array.isArray(data.keys) ? data.keys : [];
  cachedJwks = { keys, expiresAt: now + maxAgeSeconds * 1000 };
  return keys;
}

/**
 * Strictly verify a Firebase ID token cryptographically using Web Crypto RS256
 * against Google's public Firebase JWKS. Works in both Node.js and Cloudflare Workers.
 * Validates Google's signature, project audience, issuer, and expiration.
 */
export async function verifyFirebaseIdToken(firebaseIdToken: string): Promise<{
  uid: string;
  email: string;
  name: string;
  picture: string | null;
  emailVerified: boolean;
} | null> {
  if (!firebaseIdToken || typeof firebaseIdToken !== "string") return null;

  try {
    const parts = firebaseIdToken.split(".");
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, encodedSignature] = parts;
    const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(encodedHeader);
    if (header.alg !== "RS256" || !header.kid) return null;

    const jwks = await getFirebasePublicKeys();
    const matchingJwk = jwks.find((k) => (k as JsonWebKey & { kid?: string }).kid === header.kid);
    if (!matchingJwk) return null;

    const cryptoKey = await crypto.subtle.importKey(
      "jwk",
      matchingJwk,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const signingInput = new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`);
    const signatureBytes = base64UrlToUint8Array(encodedSignature);
    const isValidSignature = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      cryptoKey,
      signatureBytes as BufferSource,
      signingInput
    );
    if (!isValidSignature) return null;

    const claims = decodeBase64UrlJson<{
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      iat?: number;
      auth_time?: number;
      email?: string;
      email_verified?: boolean;
      name?: string;
      picture?: string;
    }>(encodedPayload);

    const projectId =
      process.env.FIREBASE_PROJECT_ID ||
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
      "rasor-iitmbs";

    const currentEpochSeconds = Math.floor(Date.now() / 1000);
    if (!claims.sub || typeof claims.sub !== "string") return null;
    if (claims.aud !== projectId) return null;
    if (claims.iss !== `https://securetoken.google.com/${projectId}`) return null;
    if (!claims.exp || claims.exp <= currentEpochSeconds) return null;
    if (!claims.iat || claims.iat > currentEpochSeconds + 60) return null;
    if (!claims.email) return null;

    // Verify token authentication freshness to prevent relay attacks with stolen/intercepted tokens
    if (claims.auth_time) {
      const tokenAuthenticationAgeSeconds = currentEpochSeconds - claims.auth_time;
      const maximumAllowedAuthenticationAgeSeconds = 300; // 5 minutes

      if (tokenAuthenticationAgeSeconds > maximumAllowedAuthenticationAgeSeconds) {
        console.warn(
          `Firebase token rejected: authentication timestamp is too old (${tokenAuthenticationAgeSeconds}s ago).`
        );
        return null;
      }
    }

    return {
      uid: claims.sub,
      email: claims.email.trim().toLowerCase(),
      name: claims.name || "IITM Student",
      picture: claims.picture || null,
      emailVerified: Boolean(claims.email_verified),
    };
  } catch (verificationError) {
    console.warn(
      "Firebase ID token cryptographic verification failed:",
      (verificationError as Error)?.message || verificationError
    );
    return null;
  }
}

export function getSessionFromRequest(incomingRequest: NextRequest): SessionUser | null {
  try {
    const cookieSessionToken = incomingRequest.cookies.get(COOKIE_NAME)?.value;
    const authorizationHeaderValue = incomingRequest.headers.get("authorization");
    const bearerSessionToken = authorizationHeaderValue?.startsWith("Bearer ")
      ? authorizationHeaderValue.slice(7)
      : null;
    const resolvedSessionToken = cookieSessionToken || bearerSessionToken;

    if (!resolvedSessionToken) return null;

    const decodedTokenPayload = verifyHs256Jwt<{
      sub: string;
      uid?: string;
      email: string;
      name: string;
      displayName?: string;
      photoURL?: string | null;
      role: UserRole;
      tokenVersion?: number;
    }>(resolvedSessionToken, getJwtSecret());

    return {
      userId: decodedTokenPayload.sub,
      uid: decodedTokenPayload.uid || decodedTokenPayload.sub,
      email: decodedTokenPayload.email,
      name: decodedTokenPayload.name,
      displayName: decodedTokenPayload.displayName || decodedTokenPayload.name,
      photoURL: decodedTokenPayload.photoURL || null,
      role: decodedTokenPayload.role,
      tokenVersion: decodedTokenPayload.tokenVersion,
    };
  } catch {
    return null;
  }
}

export function requireAuthSession(
  incomingRequest: NextRequest
): { user: SessionUser; error?: never } | { user?: never; error: NextResponse } {
  const authenticatedUser = getSessionFromRequest(incomingRequest);
  if (!authenticatedUser) {
    return {
      error: NextResponse.json(
        { success: false, message: "Not authenticated." },
        { status: 401 }
      ),
    };
  }
  return { user: authenticatedUser };
}

export function requireRoleSession(
  incomingRequest: NextRequest,
  ...permittedRolesInput: (UserRole | UserRole[])[]
): { user: SessionUser; error?: never } | { user?: never; error: NextResponse } {
  const authenticationResult = requireAuthSession(incomingRequest);
  if (authenticationResult.error) return authenticationResult;

  const flattenedPermittedRoles = permittedRolesInput.flat();
  const activeUser = authenticationResult.user;
  const isSuperAdministrator =
    activeUser.role === "master_admin" || activeUser.role === "webops";

  if (
    !isSuperAdministrator &&
    flattenedPermittedRoles.length > 0 &&
    !flattenedPermittedRoles.includes(activeUser.role)
  ) {
    return {
      error: NextResponse.json(
        { success: false, message: "You do not have permission to perform this action." },
        { status: 403 }
      ),
    };
  }

  return { user: activeUser };
}

/**
 * Validates that the session user's tokenVersion matches the database record.
 * Returns false if the session has been invalidated (e.g. via logout or role change).
 */
export async function isSessionTokenVersionValid(sessionUser: SessionUser): Promise<boolean> {
  if (sessionUser.tokenVersion === undefined) {
    return true;
  }

  try {
    const { connectDB } = await import("@/lib/mongodb");
    const { UserModel } = await import("@/models");
    await connectDB();

    const databaseUser = await UserModel.findOne({
      $or: [{ _id: sessionUser.userId }, { email: sessionUser.email }],
    })
      .select("tokenVersion")
      .lean();

    if (!databaseUser) {
      return false;
    }

    const currentDatabaseTokenVersion = databaseUser.tokenVersion ?? 0;
    return sessionUser.tokenVersion === currentDatabaseTokenVersion;
  } catch {
    // If database is temporarily unreachable, fallback to verified cryptographic signature
    return true;
  }
}

/**
 * Server Component session retriever using next/headers cookies()
 */
export async function getServerSession(): Promise<SessionUser | null> {
  try {
    await ensureCloudflareEnv();
    const cookieStorage = await cookies();
    const storedSessionToken = cookieStorage.get(COOKIE_NAME)?.value;
    if (!storedSessionToken) return null;

    const verifiedTokenPayload = verifyHs256Jwt<{
      sub: string;
      uid?: string;
      email: string;
      name: string;
      displayName?: string;
      photoURL?: string | null;
      role: UserRole;
      tokenVersion?: number;
    }>(storedSessionToken, getJwtSecret());

    const sessionUser: SessionUser = {
      userId: verifiedTokenPayload.sub,
      uid: verifiedTokenPayload.uid || verifiedTokenPayload.sub,
      email: verifiedTokenPayload.email,
      name: verifiedTokenPayload.name,
      displayName: verifiedTokenPayload.displayName || verifiedTokenPayload.name,
      photoURL: verifiedTokenPayload.photoURL || null,
      role: verifiedTokenPayload.role,
      tokenVersion: verifiedTokenPayload.tokenVersion,
    };

    const isTokenStillActive = await isSessionTokenVersionValid(sessionUser);
    if (!isTokenStillActive) {
      return null;
    }

    return sessionUser;
  } catch {
    return null;
  }
}

/**
 * Server Component Route Guard:
 * Must be called at the start of any /admin page or layout before any data is fetched.
 * Strictly redirects unauthorized visitors on the server before database queries execute.
 */
export async function requireServerAdmin(
  permittedRoles?: UserRole[]
): Promise<SessionUser> {
  const activeSession = await getServerSession();

  if (!activeSession) {
    redirect("/login");
  }

  if (!isAdminRole(activeSession.role)) {
    redirect("/?error=unauthorized");
  }

  if (permittedRoles && permittedRoles.length > 0) {
    const isSuperAdministrator =
      activeSession.role === "master_admin" || activeSession.role === "webops";

    if (!isSuperAdministrator && !permittedRoles.includes(activeSession.role)) {
      redirect("/admin?error=forbidden");
    }
  }

  return activeSession;
}
