"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { publicationsData } from "@/data/publicationsData";
import PublicationCard from "@/components/Publications/PublicationCard";
import EventHead from "@/components/Eventheadsection/EventHead";
import { apiFetch } from "@/lib/api";

export default function Publications() {
  const router = useRouter();
  const [allPublications, setAllPublications] = useState(publicationsData);
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    window.scrollTo(0, 0);
    let mounted = true;
    apiFetch("/api/publications")
      .then((data) => {
        if (!mounted || !Array.isArray(data) || data.length === 0) return;
        const dynamicPubs = data
          .filter((p) => String(p.status || "").trim().toLowerCase() !== "draft")
          .map((p) => ({
            id: p.publicationId || p.id,
            title: p.title,
            shortTitle: p.shortTitle || p.title,
            authors: p.authors || "",
            editor: p.editor || "",
            summary: p.summary || p.description || "",
            link: p.link || p.fileUrl || "",
            image: p.image || p.coverImageUrl || "",
            date: p.date || p.year || "",
            readTime: p.readTime || "Research Paper",
          }));
        const existingIds = new Set(dynamicPubs.map((item) => String(item.id)));
        setAllPublications([
          ...dynamicPubs,
          ...publicationsData.filter((item) => !existingIds.has(String(item.id))),
        ]);
      })
      .catch(() => {
        // Fallback to static publicationsData
      });
    return () => {
      mounted = false;
    };
  }, []);

  const publications = allPublications.slice(0, visibleCount);
  const hasMore = visibleCount < allPublications.length;

  const loadMore = () => {
    setVisibleCount((prev) => prev + 3);
  };

  return (
    <main className="min-h-screen bg-[#F0F0F0]">
      <EventHead eventname={"publications"} />

      <section className="mx-auto w-full max-w-[1600px] px-5 pb-16 pt-14 md:px-8 md:pt-16">
        <div className="space-y-14 md:space-y-16">
          {publications.map((publication, index) => (
            <PublicationCard
              key={publication.id}
              publication={publication}
              reverse={index % 2 !== 0}
              onClick={() => router.push(`/publication/${publication.id}`)}
            />
          ))}
        </div>

        {hasMore && (
          <div className="mt-16 flex justify-center">
            <button
              onClick={loadMore}
              className="border-2 border-[#E0A63C] bg-transparent px-8 py-3 text-sm font-medium tracking-[5px] transition-colors hover:bg-[#E0A63C] hover:text-white md:px-16 md:text-lg"
            >
              LOAD MORE
            </button>
          </div>
        )}
      </section>
    </main>
  );
}