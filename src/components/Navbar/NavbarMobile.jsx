"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, Menu } from "lucide-react";
import { useAuth, isAdminUser } from "@/context/AuthContext";

const NavbarMobile = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const handleItemClick = () => {
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const linkClass = (href, matchPrefix = false) => {
    const isActive = matchPrefix
      ? pathname === href || pathname?.startsWith(`${href}/`)
      : pathname === href;
    return `hover:text-red-800 block py-2 px-4 text-lg ${isActive ? "text-red-800 font-bold underline underline-offset-8" : ""
      }`;
  };

  return (
    <div className=" bg-white">
      {/* Logo and branding */}
      <div className="flex flex-row items-center justify-between p-4">
        <div className="flex flex-row items-center gap-4">
          <img
            className="rounded-full h-[7vh] w-[7vh] object-contain"
            src="/logorasor.svg"
            alt="Logo"
          />
          <div className="flex flex-col justify-center">
            <h1 className="font-bold text-2xl tracking-wider leading-none">
              RaSoR
            </h1>
            <h1 className="text-sm font-light leading-none">IITM BS Degree</h1>
          </div>
        </div>

        {/* Mobile menu button */}
        <button className="flex items-center" onClick={toggleMobileMenu}>
          {isMobileMenuOpen ? (
            <X className="h-8 w-8" />
          ) : (
            <Menu className="h-8 w-8" />
          )}
        </button>
      </div>

      {/* Mobile navigation links */}
      {isMobileMenuOpen && (
        <div className="p-4 flex flex-col gap-1">
          <Link
            className={linkClass("/")}
            href="/"
            onClick={() => handleItemClick()}
          >
            Home
          </Link>
          <Link
            className={linkClass("/about-us")}
            href="/about-us"
            onClick={() => handleItemClick()}
          >
            About
          </Link>
          <Link
            className={linkClass("/events", true)}
            href="/events"
            onClick={() => handleItemClick()}
          >
            Events
          </Link>
          <Link
            className={linkClass("/publications", true)}
            href="/publications"
            onClick={() => handleItemClick()}
          >
            Publications
          </Link>
          <Link
            className={linkClass("/blog", true)}
            href="/blog"
            onClick={() => handleItemClick()}
          >
            Blogs
          </Link>
          <Link
            className={linkClass("/team")}
            href="/team"
            onClick={() => handleItemClick()}
          >
            Our Team
          </Link>
          <Link
            className={linkClass("/Contact-us")}
            href="/Contact-us"
            onClick={() => handleItemClick()}
          >
            Contact Us
          </Link>
          <Link
            className={linkClass("/Join-us")}
            href="/Join-us"
            onClick={() => handleItemClick()}
          >
            Join Us
          </Link>
          {user ? (
            <>
              {isAdminUser(user) && (
                <Link
                  className={linkClass("/admin", true)}
                  href="/admin"
                  onClick={() => handleItemClick()}
                >
                  Admin Portal
                </Link>
              )}
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  handleItemClick();
                }}
                className="text-left py-2 px-4 text-lg text-red-700"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              className={linkClass("/login")}
              href={`/login?redirect=${encodeURIComponent(pathname || "/")}`}
              onClick={() => handleItemClick()}
            >
              Login
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default NavbarMobile;