"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { publicationsData } from "@/data/publicationsData";
import { apiFetch } from "@/lib/api";

import { toDrivePreviewUrl, isDirectPdf } from "@/lib/drive";

// Drive share links (view / open?id= / uc?id=) -> embeddable /preview; plain .pdf URLs embed as-is
const toPreviewUrl = (link = "") =>
  toDrivePreviewUrl(link) || (isDirectPdf(link) ? link : null);

export default function PublicationDetail() {
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const router = useRouter();

  const staticPub = publicationsData.find((p) => String(p.id) === String(id));
  const [dynamicPub, setDynamicPub] = useState(null);
  const [loadingDynamic, setLoadingDynamic] = useState(!staticPub);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (staticPub || !id) {
      setLoadingDynamic(false);
      return;
    }
    let mounted = true;
    setLoadingDynamic(true);
    apiFetch(`/api/publications/${id}`)
      .then((p) => {
        if (!mounted || !p || String(p.status || "").trim().toLowerCase() === "draft") {
          if (mounted) setDynamicPub(null);
          return;
        }
        setDynamicPub({
          id: p.publicationId || p.id,
          title: p.title,
          shortTitle: p.shortTitle || p.title,
          authors: p.authors || "",
          editor: p.editor || "",
          summary: p.summary || p.description || "",
          link: p.link || p.fileUrl || p.pdfUrl || "",
        });
      })
      .catch(() => {
        if (mounted) setDynamicPub(null);
      })
      .finally(() => {
        if (mounted) setLoadingDynamic(false);
      });
    return () => {
      mounted = false;
    };
  }, [id, staticPub]);

  const publication = staticPub || dynamicPub;

  const BackButton = () => (
    <button
      onClick={() => router.push("/publications")}
      className="text-sm tracking-widest text-gray-500 transition-colors hover:text-gray-900"
    >
      ← BACK TO PUBLICATIONS
    </button>
  );

  if (loadingDynamic) {
    return (
      <main className="min-h-screen bg-white">
        <div className="mx-auto max-w-3xl px-6 py-24 text-center">
          <p className="text-gray-600">Loading publication...</p>
        </div>
      </main>
    );
  }

  if (!publication) {
    return (
      <main className="min-h-screen bg-white">
        <div className="mx-auto max-w-3xl px-6 py-24 text-center">
          <h1 className="mb-8 text-3xl font-semibold text-gray-900">
            Publication not found
          </h1>
          <BackButton />
        </div>
      </main>
    );
  }

  const { title: fullTitle, shortTitle, authors, editor, summary, link } =
    publication;
  // Show the short main title (e.g. "Algorithmic Cybersecurity") when one is set
  const title = shortTitle || fullTitle;
  const previewUrl = toPreviewUrl(link);

  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-3xl px-6 py-12 md:py-20">
        <BackButton />

        {/* Header */}
        <header className="mt-14">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-gray-900 md:text-5xl md:leading-[1.15]">
            {title}
          </h1>

          <div className="mt-8 h-[2px] w-16 bg-[#DFA43A]" />

          <dl className="mt-8 space-y-3 text-base">
            {authors && (
              <div className="flex flex-col gap-1 sm:flex-row sm:gap-4">
                <dt className="w-24 flex-shrink-0 font-semibold text-gray-900">
                  Author(s)
                </dt>
                <dd className="leading-7 text-gray-600">{authors}</dd>
              </div>
            )}
            {editor && (
              <div className="flex flex-col gap-1 sm:flex-row sm:gap-4">
                <dt className="w-24 flex-shrink-0 font-semibold text-gray-900">
                  Editor(s)
                </dt>
                <dd className="leading-7 text-gray-600">{editor}</dd>
              </div>
            )}
          </dl>
        </header>

        {/* Summary */}
        {summary && (
          <section className="mt-12 border-l-2 border-[#DFA43A] pl-6">
            <p className="text-lg leading-8 text-gray-700">{summary}</p>
          </section>
        )}

        {/* Paper */}
        <section className="mt-14">
          {previewUrl ? (
            <>
              <div className="overflow-hidden rounded-lg border border-gray-200">
                <iframe
                  src={previewUrl}
                  title={title}
                  className="h-[80vh] w-full"
                  allow="autoplay"
                />
              </div>
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-block border-b border-[#DFA43A] pb-1 text-sm tracking-widest text-gray-900 transition-colors hover:text-red-800"
              >
                OPEN IN NEW TAB
              </a>
            </>
          ) : (
            <p className="text-gray-500">
              The paper for this publication isn&apos;t available yet.
            </p>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-20 flex items-center gap-3 border-t border-gray-200 pt-8">
          <img
            src="/logorasor.svg"
            alt="RaSoR"
            className="h-8 w-8 object-contain"
          />
          <span className="text-sm text-gray-500">
            Ramanujan Society of Research, IITM
          </span>
        </footer>
      </div>
    </main>
  );
}