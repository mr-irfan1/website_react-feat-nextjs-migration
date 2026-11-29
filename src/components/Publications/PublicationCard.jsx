import React from "react";

const FONT = {};

export default function PublicationCard({ publication, reverse = false, onClick }) {
  const { title: fullTitle = "", shortTitle, image, date, readTime, authors, editor, summary, summaryText } = publication;
  // Use the short title on the card when one is set (full title stays in the data)
  const title = shortTitle || fullTitle;
  const meta = [readTime, date].filter(Boolean).join(", ");

  const handleKey = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick?.();
    }
  };

  return (
    <article
      onClick={onClick}
      onKeyDown={handleKey}
      role="link"
      tabIndex={0}
      aria-label={`Read ${title.trim()}`}
      style={FONT}
      className="cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#DFA43A] focus-visible:ring-offset-8 focus-visible:ring-offset-[#F0F0F0]"
    >
      <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-8">
        {/* ===== IMAGE ===== */}
        <div className={reverse ? "md:order-2" : "md:order-1"}>
          <div className="relative aspect-[3/2] overflow-hidden rounded-2xl shadow-[0_6px_10px_-2px_rgba(0,0,0,0.45)]">
            <img
              src={image || "/logorasor.svg"}
              alt={title.trim()}
              loading="lazy"
              className={`h-full w-full ${image ? "object-cover" : "bg-white object-contain p-16"}`}
            />

            {/* light bottom shade for text legibility */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/40 to-transparent"
            />

            {/* Logo + society name */}
            <div className="absolute bottom-[8%] left-[6%] right-[6%] flex items-center gap-4 md:gap-5">
              <img
                src="/logorasor.svg"
                alt="RaSoR"
                className="h-14 w-14 flex-shrink-0 object-contain sm:h-20 sm:w-20 lg:h-24 lg:w-24"
              />
              <p className="text-base font-medium leading-snug text-white/95 sm:text-xl lg:text-[1.65rem] lg:leading-[1.5]">
                Ramanujan Society of Research,
                <br />
                IIT-Madras
              </p>
            </div>
          </div>
        </div>

        {/* ===== TEXT ===== */}
        <div className={`min-w-0 ${reverse ? "md:order-1 md:pl-[3%]" : "md:order-2 md:pr-[6%]"}`}>
          {meta && <p className="mb-2 text-sm font-semibold text-gray-900">{meta}</p>}

          <h2 className="break-words text-4xl font-bold leading-tight text-black lg:text-5xl">
            {title.trim()}
          </h2>

          {authors && (
            <p className="mt-5 text-lg leading-snug text-gray-800 lg:text-xl">
              <span className="font-semibold text-black">Author(s): </span>
              {authors}
            </p>
          )}

          {editor && (
            <p className="mt-2 text-lg leading-snug text-gray-800 lg:text-xl">
              <span className="font-semibold text-black">Editor(s): </span>
              {editor}
            </p>
          )}

          {(summary || summaryText) && (
            <p className="mt-6 text-justify text-base leading-8 text-[#555] lg:text-lg lg:leading-8">
              {summaryText ? (
                <>
                  <span className="font-bold text-[#444]">{summary}</span>
                  {summaryText}
                </>
              ) : (
                summary
              )}
              <span className="font-bold text-[#444]">... Read more</span>
            </p>
          )}
        </div>
      </div>

      {/* Yellow line after every article (a bit shorter than full width) */}
      <div className="mx-auto mt-14 h-[2px] w-[80%] bg-[#E0A63C] md:mt-16" />
    </article>
  );
}