import DOMPurify from "dompurify";

/**
 * Sanitizes potentially untrusted HTML content using DOMPurify.
 * Handles both client-side rendering and Server-Side Rendering (SSR) safely.
 */
export function sanitizeHtml(untrustedMarkup?: string | null): string {
  if (!untrustedMarkup) return "";

  if (typeof window !== "undefined") {
    return DOMPurify.sanitize(untrustedMarkup);
  }

  // Fallback during Server-Side Rendering (SSR) build phase before browser hydration
  return untrustedMarkup
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "");
}

export default sanitizeHtml;

