"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const ADMIN_ROLES = ["rnd", "pr", "webops", "master_admin"];

/**
 * @param {{ children: React.ReactNode, roles?: string[] }} props
 */
export default function RequireAdminAuth({ children, roles }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      const target = pathname
        ? `/login?from=${encodeURIComponent(pathname)}`
        : "/login";
      router.replace(target);
    }
  }, [loading, user, router, pathname]);

  if (loading) {
    return (
      <div className="flex justify-center items-center bg-[#14070A] min-h-screen text-white">
        Loading…
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Must have at least an admin role to access /admin
  if (!ADMIN_ROLES.includes(user.role)) {
    return (
      <div className="flex flex-col justify-center items-center gap-3 bg-[#14070A] min-h-screen text-white p-6 text-center">
        <p className="text-lg font-medium">
          Your account ({user.email}) does not have Admin Portal privileges.
        </p>
        <button
          type="button"
          onClick={() => router.push("/")}
          className="mt-2 px-5 py-2 rounded-lg bg-[#861D1D] hover:bg-[#6f1717] text-sm font-medium text-white transition"
        >
          Return to Home
        </button>
      </div>
    );
  }

  if (
    roles &&
    roles.length > 0 &&
    user.role !== "master_admin" &&
    user.role !== "webops" &&
    !roles.includes(user.role)
  ) {
    return (
      <div className="flex flex-col justify-center items-center gap-2 bg-[#14070A] min-h-screen text-white">
        <p className="text-lg">You don&apos;t have access to this page.</p>
      </div>
    );
  }

  return <>{children}</>;
}
