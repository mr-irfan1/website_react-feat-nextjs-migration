"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { BlogCard } from "@/components/Blog/BlogCard";
import EventHead from "@/components/Eventheadsection/EventHead";
import { BlogsData } from "@/data/blogsData";
import { apiFetch } from "@/lib/api";

export default function Blog() {
  const router = useRouter();
  const [combinedBlogs, setCombinedBlogs] = useState(BlogsData);
  const [visibleCount, setVisibleCount] = useState(6);

    useEffect(() => {
    window.scrollTo(0, 0);
    let mounted = true;

    const isDraftPost = (b) => {
      if (String(b.status || "").trim().toLowerCase() === "draft") return true;
      if (b.organizationName) {
        try {
          const parsed = typeof b.organizationName === "string" ? JSON.parse(b.organizationName) : b.organizationName;
          if (String(parsed?.status || "").trim().toLowerCase() === "draft") return true;
        } catch {
          if (/["']status["']\s*:\s*["']draft["']/i.test(String(b.organizationName))) return true;
        }
      }
      return false;
    };

    const resolveOrgName = (b) => {
      if (b.author) return b.author;
      if (b.authorName) return b.authorName;
      if (b.organizationName) {
        try {
          const parsed = typeof b.organizationName === "string" ? JSON.parse(b.organizationName) : b.organizationName;
          if (parsed?.org) return parsed.org;
          if (parsed?.author) return parsed.author;
        } catch {}
        if (!String(b.organizationName).startsWith("{")) return b.organizationName;
      }
      return "Ramanujan Society of Research";
    };

    apiFetch("/api/blogs")
      .then((data) => {
        if (!mounted || !Array.isArray(data) || data.length === 0) return;
        const dynamicBlogs = data
          .filter((b) => !isDraftPost(b))
          .map((b) => ({
            id: b.blogId || b._id || b.id,
            title: b.title,
            heading: b.heading || b.title,
            content: b.content || "",
            image: b.coverImageUrl || b.bannerUrl || b.image || "/logorasor.svg",
            readTime: b.readTime || "5 Mins Read",
            date:
              b.date ||
              (b.publishedAt
                ? new Date(b.publishedAt).toLocaleDateString()
                : b.createdAt
                ? new Date(b.createdAt).toLocaleDateString()
                : ""),
            organizationName: resolveOrgName(b),
            isLinkedIn: Boolean(b.isLinkedIn || b.source === "linkedin"),
            link: b.linkedinUrl || b.link || "",
          }));
        const existingIds = new Set(dynamicBlogs.map((item) => String(item.id)));
        const merged = [
          ...dynamicBlogs,
          ...BlogsData.filter((item) => !existingIds.has(String(item.id))),
        ];
        setCombinedBlogs(merged);
      })
      .catch(() => {
        // Fallback to static BlogsData
      });
    return () => {
      mounted = false;
    };
  }, []);

  const blogPosts = combinedBlogs.slice(0, visibleCount);
  const hasMore = visibleCount < combinedBlogs.length;

  const loadMore = () => {
    setVisibleCount((prev) => prev + 3);
  };

  const handleCardClick = (post) => {
    router.push(`/blog/${post.id}`);
  };

  return (
    <div>
      <EventHead eventname={"blogs"} />
      <div className="min-h-screen py-10">
        <div className="container mx-auto md:px-16 pb-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {blogPosts.map((post) => (
              <div
                key={post.id}
                className="cursor-pointer transform transition-transform hover:scale-105"
                onClick={() => handleCardClick(post)}
              >
                <BlogCard {...post} isLinkedIn={post.isLinkedIn} />
              </div>
            ))}
          </div>
          {hasMore && (
            <div className="mt-16 flex justify-center">
              <button
                className="border-2 border-yellow-500 bg-white px-4 md:px-16 py-2 text-lg md:text-xl tracking-widest md:tracking-[8px] font-light text-black transition-colors hover:bg-gray-50"
                onClick={loadMore}
              >
                LOAD MORE
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
