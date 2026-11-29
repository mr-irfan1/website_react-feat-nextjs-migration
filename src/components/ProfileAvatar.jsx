"use client";

import React, { useState, useEffect } from "react";

const FALLBACK = "/logorasor.svg";

/**
 * Profile picture that survives Google/Firebase avatar quirks:
 * - no-referrer: lh3.googleusercontent.com rejects hotlinked requests that send a Referer
 * - onError: falls back to the RaSoR logo if the URL is expired/blocked/rate-limited
 */
export default function ProfileAvatar({ src, alt = "Profile", className = "" }) {
  const [failed, setFailed] = useState(false);

  // a new photo URL (e.g. after re-login) deserves a fresh attempt
  useEffect(() => setFailed(false), [src]);

  return (
    <img
      src={src && !failed ? src : FALLBACK}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
