import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Route protection and network security middleware.
 * Behavior is strictly conditioned on .env NODE_ENV:
 * - When NODE_ENV === "development": Allows plain HTTP, prevents HTTPS redirection, and sends max-age=0 to clear any cached HSTS.
 * - When NODE_ENV === "production": Strictly enforces HTTPS and applies full HSTS policy to prevent Wi-Fi / network sniffing.
 */
export function middleware(incomingRequest: NextRequest) {
  const currentEnvironment = process.env.NODE_ENV || "development";
  const isDevelopmentEnvironment = currentEnvironment === "development";
  const isProductionEnvironment = currentEnvironment === "production";

  const incomingProtocol = incomingRequest.headers.get("x-forwarded-proto");
  const requestHost = incomingRequest.headers.get("host") || incomingRequest.nextUrl.host || "";
  const requestHostname = incomingRequest.nextUrl.hostname;

  const isLocalDevelopmentHost =
    requestHost.includes("localhost") ||
    requestHost.includes("127.0.0.1") ||
    requestHostname === "localhost" ||
    requestHostname === "127.0.0.1";

  // 1. In production only: Enforce HTTPS redirection to protect against Wi-Fi / local network sniffing
  // Never redirect on localhost / 127.0.0.1 regardless of environment
  if (isProductionEnvironment && !isLocalDevelopmentHost && incomingProtocol === "http") {
    const secureRedirectUrl = new URL(
      `https://${requestHost}${incomingRequest.nextUrl.pathname}${incomingRequest.nextUrl.search}`
    );
    return NextResponse.redirect(secureRedirectUrl, 307);
  }

  // 2. Route protection for administration pages
  const activeSessionToken = incomingRequest.cookies.get("rasor_session_token")?.value;
  const requestedPath = incomingRequest.nextUrl.pathname;

  const isVisitingAdminSection = requestedPath.startsWith("/admin");
  const isUnauthenticatedVisitor = !activeSessionToken;

  if (isVisitingAdminSection && isUnauthenticatedVisitor) {
    const redirectionLoginUrl = new URL("/login", incomingRequest.url);
    redirectionLoginUrl.searchParams.set("from", requestedPath);
    return NextResponse.redirect(redirectionLoginUrl);
  }

  const response = NextResponse.next();

  // 3. HSTS policy conditioned directly on environment and host:
  // - On localhost / development: Explicitly clear any previously cached HSTS (max-age=0) so local HTTP requests are never blocked
  // - In live production: Enforce strict HSTS policy across all production traffic
  if (isDevelopmentEnvironment || isLocalDevelopmentHost) {
    response.headers.set("Strict-Transport-Security", "max-age=0");
  } else if (isProductionEnvironment && !isLocalDevelopmentHost) {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload"
    );
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
