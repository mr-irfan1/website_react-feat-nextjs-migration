"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import AdminTitlebar from "@/components/AdminTitlebar/AdminTitlebar";
import { StatCard } from "@/components/AdminUI";
import AdminWidgets from "@/components/AdminWidgets/AdminWidgets";
import api from "@/lib/api";
import {
  FileText,
  PenLine,
  Calendar,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

/**
 * @param {{
 *   initialCounts?: { blogs: number; publications: number; events: number } | null;
 *   initialData?: {
 *     events?: any[];
 *     blogs?: any[];
 *     publications?: any[];
 *     announcements?: any[];
 *     teamMembers?: any[];
 *   } | null;
 * }} props
 */
const AdminPortal = ({ initialCounts = null, initialData = null }) => {
  const { user } = useAuth();
  const [counts, setCounts] = useState(
    initialCounts || {
      blogs: 0,
      publications: 0,
      events: 0,
    }
  );

  useEffect(() => {
    if (initialCounts) return;

    const loadStats = async () => {
      try {
        const [blogsRes, pubsRes, eventsRes] = await Promise.allSettled([
          api.get("/blogs"),
          api.get("/publications"),
          api.get("/events"),
        ]);
        setCounts({
          blogs:
            blogsRes.status === "fulfilled" && Array.isArray(blogsRes.value.data)
              ? blogsRes.value.data.length
              : 0,
          publications:
            pubsRes.status === "fulfilled" && Array.isArray(pubsRes.value.data)
              ? pubsRes.value.data.length
              : 0,
          events:
            eventsRes.status === "fulfilled" &&
            Array.isArray(eventsRes.value.data)
              ? eventsRes.value.data.length
              : 0,
        });
      } catch {
        // Ignore stat loading error
      }
    };
    loadStats();
  }, [initialCounts]);

  const canManageRnd =
    user?.role === "master_admin" || user?.role === "rnd";
  const canManagePr =
    user?.role === "master_admin" || user?.role === "pr";

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#191A1D] flex flex-col font-sans flex-1">
      <AdminTitlebar title="Overview" />

      <div className="p-3.5 sm:p-6 md:p-8 max-w-[1600px] w-full mx-auto space-y-3.5 sm:space-y-6 flex-1 min-w-0">
        <div className="bg-white border border-[#D9D9D9] rounded-2xl p-4 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h2 className="text-base sm:text-xl font-bold text-[#191A1D]">
              Welcome back, {user?.name || user?.displayName || "Admin"}
            </h2>
            <p className="text-xs sm:text-sm text-[#62666D] mt-0.5 sm:mt-1 leading-relaxed">
              Manage RaSoR&apos;s research publications, blogs, and community
              events from one unified portal.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[#F5F6F8] border border-[#D9D9D9] text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#38141B] self-start sm:self-auto flex-shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#861D1D]" />
            Role: {user?.role?.replace("_", " ") || "Admin"}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4">
          <StatCard
            label="Published Blogs"
            value={counts.blogs}
            icon={PenLine}
            variant="emerald"
          />
          <StatCard
            label="Research Publications"
            value={counts.publications}
            icon={FileText}
            variant="sky"
          />
          <StatCard
            label="Scheduled Events"
            value={counts.events}
            icon={Calendar}
            variant="rose"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
          {canManageRnd && (
            <Link
              href="/admin/blogs"
              className="bg-white border border-[#D9D9D9] hover:border-[#2A9B61] rounded-2xl p-4 sm:p-6 shadow-xs hover:shadow-md transition-all group flex flex-col justify-between gap-3 sm:gap-4"
            >
              <div>
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mb-3 sm:mb-4">
                  <PenLine className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                  Manage Blogs
                </h3>
                <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                  Write native Markdown articles or import LinkedIn posts with
                  real-time preview.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] group-hover:translate-x-1 transition-transform">
                Open Blogs Manager <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          )}

          {canManageRnd && (
            <Link
              href="/admin/publications"
              className="bg-white border border-[#D9D9D9] hover:border-[#2868B7] rounded-2xl p-4 sm:p-6 shadow-xs hover:shadow-md transition-all group flex flex-col justify-between gap-3 sm:gap-4"
            >
              <div>
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center mb-3 sm:mb-4">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                  Manage Publications
                </h3>
                <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                  Publish research papers, technical analyses, and external PDF
                  or Drive links.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] group-hover:translate-x-1 transition-transform">
                Open Publications <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          )}

          {canManagePr && (
            <Link
              href="/admin/events"
              className="bg-white border border-[#D9D9D9] hover:border-[#B91C1C] rounded-2xl p-4 sm:p-6 shadow-xs hover:shadow-md transition-all group flex flex-col justify-between gap-3 sm:gap-4"
            >
              <div>
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FEE2E2] text-[#B91C1C] flex items-center justify-center mb-3 sm:mb-4">
                  <Calendar className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                  Manage Events
                </h3>
                <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                  Schedule community webinars, spotlight sessions, and manage
                  the event queue.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C] group-hover:translate-x-1 transition-transform">
                Open Events Calendar <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          )}
        </div>

        {/* Dashboard Operational Widgets: Calendar, Content Queue, Change Log, Key Roles */}
        <div className="pt-1 sm:pt-2">
          <AdminWidgets
            initialEvents={initialData?.events}
            initialBlogs={initialData?.blogs}
            initialPublications={initialData?.publications}
            initialAnnouncements={initialData?.announcements}
            initialTeamMembers={initialData?.teamMembers}
          />
        </div>
      </div>
    </div>
  );
};

export default AdminPortal;
