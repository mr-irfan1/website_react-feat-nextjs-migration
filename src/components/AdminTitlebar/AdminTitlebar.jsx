"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useAdminUI } from "@/context/AdminUIContext";
import { Menu } from "lucide-react";
import ProfileAvatar from "@/components/ProfileAvatar";

const AdminTitlebar = ({ title, actions, children }) => {
  const pathname = usePathname();
  const { user } = useAuth();
  const { toggleMobileSidebar } = useAdminUI();

  const segments = (pathname || "").split("/").filter(Boolean);
  const currentTab = segments[1] || "overview";

  return (
    <header className="flex flex-row items-center justify-between gap-3 bg-[#DADDE2] px-3.5 sm:px-6 w-full h-14 sm:h-16 border-b border-[#D9D9D9] flex-shrink-0">
      {/* Left: Mobile Hamburger Toggle + Title */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={toggleMobileSidebar}
          className="md:hidden flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white border border-[#CBD5E1] text-[#191A1D] hover:bg-[#F1F5F9] shadow-2xs transition-colors cursor-pointer flex-shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <h1 className="font-roboto font-bold text-[#191A1D] text-base sm:text-2xl capitalize tracking-tight whitespace-nowrap min-w-0">
          {title || currentTab}
        </h1>
      </div>

      {/* Right: Actions + Profile Pill */}
      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
        {actions || children ? (
          <div className="flex items-center gap-1.5 sm:gap-2">
            {actions || children}
          </div>
        ) : null}

        {/* Profile Pill */}
        <div
          title={`${user?.name || "Admin"} (${user?.role?.replace("_", " ") || "Admin"})`}
          className="flex items-center gap-2 sm:gap-3 bg-[#F5F6F8] border border-[#D9D9D9] shadow-2xs p-1 sm:px-3 sm:py-1.5 rounded-full sm:rounded-2xl flex-shrink-0"
        >
          <ProfileAvatar
            src={user?.photoURL}
            alt={user?.name || "Admin"}
            className="border border-[#AEB1B7] rounded-full w-7 h-7 sm:w-8 sm:h-8 object-cover flex-shrink-0"
          />

          <div className="hidden sm:flex flex-col text-left min-w-0">
            <span className="font-semibold text-[#191A1D] text-xs sm:text-sm leading-tight truncate max-w-[130px]">
              {user?.name || user?.displayName || "Admin"}
            </span>
            <span className="text-[#62666D] text-[10px] sm:text-xs leading-normal capitalize truncate">
              {user?.role?.replace("_", " ") || ""}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminTitlebar;