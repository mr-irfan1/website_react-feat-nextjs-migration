"use client";

import React, { useState, useRef, useEffect } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./Navbar.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, LogOut, ShieldCheck } from "lucide-react";
import EventsDropdown from "./EventsDropdown";
import ProfileAvatar from "@/components/ProfileAvatar";
import { useAuth, isAdminUser } from "@/context/AuthContext";

const Navbardesktop = () => {
  const NavRef = useRef(null);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const [profileOpen, setProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useGSAP(() => {
    if (!NavRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    gsap.to(NavRef.current, {
      position: "relative",
      display: "flex",
      paddingLeft: 0,
      duration: 8,
      scrollTrigger: {
        trigger: NavRef.current,
        toggleActions: "restart pause reverse pause",
        scrub: true,
        start: "clamp(bottom top)",
        end: "clamp(+=1500)",
        marker: false,
      },
    });
  }, [isScrolled]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleItemClick = () => {
    setIsMobileMenuOpen(false);
    setProfileOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleLogout = async () => {
    try {
      await logout();
      setProfileOpen(false);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const events = [
    { id: "Getting-Started", name: "Getting Started" },
    { id: "Research-101", name: "Research 101" },
    { id: "Fireside-Chat", name: "Fireside Chat" },
    { id: "Research-Xplore", name: "Research Xplore" },
  ];

  const spl_events = [
    {
      id: "Research-Summit",
      name: "Research Summit",
      isOngoing: false,
      Upcoming: true,
    },
    {
      id: "Research-Carnival",
      name: "Research Carnival",
      isOngoing: false,
      Upcoming: true,
    },
    {
      id: "Lumen-Saga",
      name: "Lumen Saga",
      isOngoing: false,
    },
  ];

  const navLinkClass = (href, matchPrefix = false) => {
    const isActive = matchPrefix
      ? pathname === href || pathname?.startsWith(`${href}/`)
      : pathname === href;
    return `hover:text-red-800 whitespace-nowrap ${isActive ? "text-red-800 font-bold underline underline-offset-8" : ""
      }`;
  };

  const mobileLinkClass = (href, matchPrefix = false) => {
    const isActive = matchPrefix
      ? pathname === href || pathname?.startsWith(`${href}/`)
      : pathname === href;
    return `hover:text-red-800 block py-2 px-4 text-xl ${isActive ? "text-red-800 font-bold underline underline-offset-8" : ""
      }`;
  };

  return (
    <div className=" bg-gray-50/85 backdrop-blur-md">
      {/* Navbar container */}
      <div className="flex flex-row justify-between items-center shadow-sm shadow-red-100 w-full h-[13vh] px-[4vw]">
        {/* Logo and branding */}
        {isScrolled && (
          <div
            ref={NavRef}
            className="flex flex-row gap-4 items-center flex-shrink-0 min-w-[210px]"
          >
            <img
              className="rounded-full h-[10vh] my-auto transition-all duration-300"
              src="/logorasor.svg"
              alt="Logo"
            />
            <div className="flex flex-col justify-center">
              <h1 className="font-bold text-3xl tracking-wider leading-none">
                RaSoR
              </h1>
              <h1 className="text-lg font-light leading-none">
                IITM BS Degree
              </h1>
            </div>
          </div>
        )}

        {/* Desktop menu */}
        <div className="hidden navbreak:flex flex-row gap-[3vw] p-[2vh] font-thick text-2xl relative items-center pr-[2vw] flex-1 justify-center">
          <div>
            <Link
              className={navLinkClass("/")}
              href="/"
              onClick={() => handleItemClick("Home")}
            >
              Home
            </Link>
          </div>

          <div>
            <Link
              className={navLinkClass("/about-us")}
              href="/about-us"
              onClick={() => handleItemClick("About")}
            >
              About
            </Link>
          </div>

          <EventsDropdown
            events={events}
            spl_events={spl_events}
            handleItemClick={handleItemClick}
          />

          <div>
            <Link
              className={navLinkClass("/publications", true)}
              href="/publications"
              onClick={() => handleItemClick("Publications")}
            >
              Publications
            </Link>
          </div>

          <div>
            <Link
              className={navLinkClass("/blog", true)}
              href="/blog"
              onClick={() => handleItemClick("Blogs")}
            >
              Blogs
            </Link>
          </div>

          <div>
            <Link
              className={navLinkClass("/team")}
              href="/team"
              onClick={() => handleItemClick("Team")}
            >
              Our Team
            </Link>
          </div>

          <div>
            <Link
              className={navLinkClass("/Contact-us")}
              href="/Contact-us"
              onClick={() => handleItemClick("Contact Us")}
            >
              Contact Us
            </Link>
          </div>

          <div>
            <Link
              className={navLinkClass("/Join-us")}
              href="/Join-us"
              onClick={() => handleItemClick("Join Us")}
            >
              Join Us
            </Link>
          </div>
        </div>

        {/* PROFILE SECTION */}
        <div className="hidden navbreak:flex items-center gap-3">
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center justify-center rounded-full overflow-hidden hover:text-red-800 transition"
                aria-label="Open profile menu"
              >
                <ProfileAvatar
                  src={user.photoURL}
                  alt={user.displayName || "Profile"}
                  className="w-11 h-11 rounded-full object-cover"
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-[55px] w-64 bg-white rounded-xl shadow-lg border border-gray-200 p-3 z-[100]">
                  <div className="px-3 py-3 border-b border-gray-200">
                    <p className="font-semibold text-gray-900 truncate">
                      {user.displayName || "IITM User"}
                    </p>
                    <p className="text-sm text-gray-500 truncate mt-1">
                      {user.email}
                    </p>
                    {user.role && user.role !== "student" && (
                      <span className="inline-block mt-1.5 text-xs font-medium uppercase px-2 py-0.5 rounded bg-red-50 text-red-800 border border-red-200">
                        {user.role.replace("_", " ")}
                      </span>
                    )}
                  </div>

                  {isAdminUser(user) && (
                    <Link
                      href="/admin"
                      onClick={() => setProfileOpen(false)}
                      className="mt-2 flex items-center gap-2 w-full rounded-lg px-3 py-2 text-sm text-gray-800 hover:bg-gray-100 transition"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#861D1D]" />
                      Admin Portal
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex items-center gap-2 w-full rounded-lg px-3 py-2 text-sm text-red-700 hover:bg-red-50 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href={`/login?redirect=${encodeURIComponent(pathname || "/")}`}
              className="px-4 py-2 rounded-lg text-base font-medium bg-[#861D1D] text-white hover:bg-[#6e1717] transition"
            >
              Login
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="navbreak:hidden flex items-center"
          onClick={toggleMobileMenu}
        >
          {isMobileMenuOpen ? (
            <X className="h-8 w-8" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Mobile view */}
      {isMobileMenuOpen && (
        <div className="navbreak:hidden w-full bg-gray-50/95 px-6 py-4 flex flex-col gap-2">
          <Link
            className={mobileLinkClass("/")}
            href="/"
            onClick={() => handleItemClick("Home")}
          >
            Home
          </Link>

          <Link
            className={mobileLinkClass("/about-us")}
            href="/about-us"
            onClick={() => handleItemClick("About")}
          >
            About
          </Link>

          <EventsDropdown
            events={events}
            spl_events={spl_events}
            handleItemClick={handleItemClick}
            mobile={true}
          />

          <Link
            className={mobileLinkClass("/publications", true)}
            href="/publications"
            onClick={() => handleItemClick("Publications")}
          >
            Publications
          </Link>

          <Link
            className={mobileLinkClass("/blog", true)}
            href="/blog"
            onClick={() => handleItemClick("Blogs")}
          >
            Blogs
          </Link>

          <Link
            className={mobileLinkClass("/team")}
            href="/team"
            onClick={() => handleItemClick("Team")}
          >
            Our Team
          </Link>

          <Link
            className={mobileLinkClass("/Contact-us")}
            href="/Contact-us"
            onClick={() => handleItemClick("Contact Us")}
          >
            Contact Us
          </Link>

          <Link
            className={mobileLinkClass("/Join-us")}
            href="/Join-us"
            onClick={() => handleItemClick("Join Us")}
          >
            Join Us
          </Link>

          {user ? (
            <div className="border-t border-gray-200 pt-3 mt-2 flex flex-col gap-2">
              {isAdminUser(user) && (
                <Link
                  href="/admin"
                  onClick={() => handleItemClick("Admin")}
                  className="py-2 px-4 text-lg font-medium text-[#861D1D]"
                >
                  Admin Portal
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="text-left py-2 px-4 text-lg text-red-700"
              >
                Logout ({user.email})
              </button>
            </div>
          ) : (
            <Link
              href={`/login?redirect=${encodeURIComponent(pathname || "/")}`}
              onClick={() => handleItemClick("Login")}
              className="py-2 px-4 text-lg font-medium text-[#861D1D]"
            >
              Login
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default Navbardesktop;