"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import "./SideBar.css";
import { useAuth } from "@/context/AuthContext";
import { useAdminUI } from "@/context/AdminUIContext";
import {
  Home,
  FileText,
  PenLine,
  Calendar,
  LogOut,
  ChevronsLeft,
  ChevronsRight,
  Globe,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { to: "/admin", label: "Overview", icon: Home, end: true },
  {
    to: "/admin/publications",
    label: "Publications",
    icon: FileText,
    roles: ["rnd"],
  },
  { to: "/admin/blogs", label: "Blogs", icon: PenLine, roles: ["rnd"] },
  { to: "/admin/events", label: "Events", icon: Calendar, roles: ["pr"] },
];

const getNavItemClass = (isActive, collapsed) =>
  `admin-nav-item relative flex items-center text-left transition-all duration-200 outline-none ${
    collapsed
      ? "justify-center mx-2 py-3 rounded-xl"
      : "ml-3.5 pl-4 pr-3 py-3 rounded-l-xl mr-0 gap-3.5"
  } ${
    isActive
      ? "admin-nav-active text-white font-semibold"
      : "text-[#C7CAD1] hover:text-white"
  }`;

const SideBar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { isMobileSidebarOpen, closeMobileSidebar } = useAdminUI();
  const [collapsed, setCollapsed] = useState(false);

  const visibleNavItems = NAV_ITEMS.filter(
    (item) =>
      !item.roles ||
      user?.role === "master_admin" ||
      (user?.role && item.roles.includes(user.role))
  );

  const handleLogout = async () => {
    closeMobileSidebar();
    await logout();
    router.push("/login");
  };

  const renderNavContent = (isMobile = false) => (
    <>
      {/* Top Brand Card */}
      <div className="px-3 pt-4 pb-6">
        <div
          className={`admin-sidebar-card flex items-center transition-all duration-300 ${
            !isMobile && collapsed
              ? "justify-center p-0 is-collapsed"
              : "gap-3.5 px-3.5 py-3 rounded-2xl justify-between"
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src="/logorasor.svg"
              alt="RaSoR Logo"
              className="flex-shrink-0 shadow-sm rounded-full w-10 h-10 object-contain"
            />
            {(!collapsed || isMobile) && (
              <div className="flex flex-col min-w-0">
                <h1 className="font-sans font-bold text-[#1E2532] text-[20px] leading-tight tracking-tight">
                  RaSoR
                </h1>
                <span className="font-medium text-[#5E687A] text-[11px] leading-tight whitespace-nowrap">
                  Admin Dashboard
                </span>
              </div>
            )}
          </div>

          {isMobile && (
            <button
              type="button"
              onClick={closeMobileSidebar}
              className="p-1.5 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-200 transition-colors cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation Menu Items */}
      <nav className="flex flex-col flex-1 gap-1 overflow-x-hidden overflow-y-auto">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.end
            ? pathname === item.to
            : pathname === item.to || pathname?.startsWith(`${item.to}/`);

          return (
            <Link
              key={item.to}
              href={item.to}
              onClick={() => {
                if (isMobile) closeMobileSidebar();
              }}
              title={!isMobile && collapsed ? item.label : undefined}
              className={getNavItemClass(isActive, !isMobile && collapsed)}
            >
              <Icon
                className={`flex-shrink-0 transition-transform duration-150 w-5 h-5 ${
                  isActive ? "text-white scale-105" : "text-[#B8BAC2]"
                }`}
                strokeWidth={isActive ? 2.2 : 1.9}
              />

              {(!collapsed || isMobile) && (
                <span className="text-[14.5px] truncate tracking-wide">
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}

        <Link
          href="/"
          onClick={() => {
            if (isMobile) closeMobileSidebar();
          }}
          title={!isMobile && collapsed ? "Public Site" : undefined}
          className={getNavItemClass(false, !isMobile && collapsed)}
        >
          <Globe
            className="flex-shrink-0 w-5 h-5 text-[#B8BAC2] transition-transform duration-150"
            strokeWidth={1.9}
          />
          {(!collapsed || isMobile) && (
            <span className="text-[14.5px] truncate tracking-wide">
              Public Website
            </span>
          )}
        </Link>

        {/* Logout Button */}
        <button
          type="button"
          onClick={handleLogout}
          title={!isMobile && collapsed ? "Logout" : undefined}
          className={getNavItemClass(false, !isMobile && collapsed)}
        >
          <LogOut
            className="flex-shrink-0 w-5 h-5 text-[#B8BAC2] transition-transform duration-150"
            strokeWidth={1.9}
          />
          {(!collapsed || isMobile) && (
            <span className="text-[14.5px] truncate tracking-wide">Logout</span>
          )}
        </button>
      </nav>

      {/* Bottom Collapse Toggle Button (Desktop Only) */}
      {!isMobile && (
        <div
          className={`p-3 flex ${collapsed ? "justify-center" : "justify-end"}`}
        >
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="flex justify-center items-center bg-[#281318] hover:bg-[#3A1C23] border border-white/10 rounded w-7 h-7 text-gray-400 hover:text-white transition-colors cursor-pointer"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronsRight className="w-4 h-4" />
            ) : (
              <ChevronsLeft className="w-4 h-4" />
            )}
          </button>
        </div>
      )}
    </>
  );

  return (
    <>
      {/* 1. Desktop Sticky Sidebar (Hidden on Mobile) */}
      <aside
        className={`admin-sidebar sticky top-0 hidden md:flex flex-col gap-6 h-screen select-none transition-all duration-200 ease-in-out flex-shrink-0 ${
          collapsed ? "w-[70px]" : "w-[260px]"
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* 2. Mobile Drawer Navigation (Visible only when toggled on Mobile) */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop Overlay */}
          <div
            onClick={closeMobileSidebar}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <aside className="relative admin-sidebar w-[280px] max-w-[85vw] h-full flex flex-col gap-6 select-none z-10 shadow-2xl">
            {renderNavContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};

export default SideBar;
