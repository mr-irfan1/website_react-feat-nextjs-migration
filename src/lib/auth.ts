import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { UserRole } from "@/models";

export const COOKIE_NAME = "rasor_session_token";
export const SESSION_COOKIE_NAME = COOKIE_NAME;
const JWT_SECRET = process.env.JWT_SECRET || "rasor-default-dev-secret-change-in-prod";

if (process.env.NODE_ENV === "production" && !process.env.JWT_SECRET) {
  throw new Error(
    "CRITICAL SECURITY CONFIGURATION ERROR: The JWT_SECRET environment variable is missing in production!"
  );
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

  return jwt.sign(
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
    JWT_SECRET,
    { expiresIn: "7d" }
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

/**
 * Strictly verify a Firebase ID token cryptographically using Firebase Admin SDK.
 * Validates Google's signature, project audience, issuer, and expiration.
 * Never falls back to unverified payload decoding.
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
    const firebaseAdminModule = await import("firebase-admin");

    const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY?.trim();
    const hasServiceAccount = Boolean(
      rawServiceAccount && rawServiceAccount.startsWith("{")
    );

    if (!firebaseAdminModule.apps.length) {
      if (hasServiceAccount && rawServiceAccount) {
        try {
          const parsedServiceAccount = JSON.parse(rawServiceAccount);
          firebaseAdminModule.initializeApp({
            credential: firebaseAdminModule.credential.cert(parsedServiceAccount),
          });
        } catch {
          const firebaseProjectId =
            process.env.FIREBASE_PROJECT_ID ||
            process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
          firebaseAdminModule.initializeApp({ projectId: firebaseProjectId });
        }
      } else {
        const firebaseProjectId =
          process.env.FIREBASE_PROJECT_ID ||
          process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
        firebaseAdminModule.initializeApp({ projectId: firebaseProjectId });
      }
    }

    // Cryptographically verify Google's signature, audience (projectId), issuer, and expiration.
    // Check revocation only when explicit service account credentials exist to avoid ADC quota project errors.
    const verifiedTokenClaims = await firebaseAdminModule
      .auth()
      .verifyIdToken(firebaseIdToken, hasServiceAccount);

    if (!verifiedTokenClaims.email) {
      return null;
    }

    // Verify token authentication freshness to prevent relay attacks with stolen/intercepted tokens
    if (verifiedTokenClaims.auth_time) {
      const currentEpochSeconds = Math.floor(Date.now() / 1000);
      const tokenAuthenticationAgeSeconds = currentEpochSeconds - verifiedTokenClaims.auth_time;
      const maximumAllowedAuthenticationAgeSeconds = 300; // 5 minutes

      if (tokenAuthenticationAgeSeconds > maximumAllowedAuthenticationAgeSeconds) {
        console.warn(
          `Firebase token rejected: authentication timestamp is too old (${tokenAuthenticationAgeSeconds}s ago).`
        );
        return null;
      }
    }

    return {
      uid: verifiedTokenClaims.uid,
      email: verifiedTokenClaims.email.trim().toLowerCase(),
      name: verifiedTokenClaims.name || "IITM Student",
      picture: verifiedTokenClaims.picture || null,
      emailVerified: Boolean(verifiedTokenClaims.email_verified),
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

    const decodedTokenPayload = jwt.verify(resolvedSessionToken, JWT_SECRET) as {
      sub: string;
      uid?: string;
      email: string;
      name: string;
      displayName?: string;
      photoURL?: string | null;
      role: UserRole;
      tokenVersion?: number;
    };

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
    const cookieStorage = await cookies();
    const storedSessionToken = cookieStorage.get(COOKIE_NAME)?.value;
    if (!storedSessionToken) return null;

    const verifiedTokenPayload = jwt.verify(storedSessionToken, JWT_SECRET) as {
      sub: string;
      uid?: string;
      email: string;
      name: string;
      displayName?: string;
      photoURL?: string | null;
      role: UserRole;
      tokenVersion?: number;
    };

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
