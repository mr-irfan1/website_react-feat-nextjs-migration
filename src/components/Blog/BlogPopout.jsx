"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ReactMarkDown from "react-markdown";
import {
  FaTimes,
  FaLinkedin,
  FaExpand,
  FaCompress,
} from "react-icons/fa";
import { BlogsData } from "@/data/blogsData";
import CommentSection from "@/components/Comments/CommentSection";

function LinkedInLink({ href, variant }) {
  if (variant === "badge") {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-blue-700"
      >
        <FaLinkedin size={18} />
        View on LinkedIn
      </a>
    );
  }

  if (variant === "button") {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block border-2 border-yellow-500 bg-white px-6 py-2 text-sm font-light tracking-widest text-black transition-colors hover:bg-gray-50 md:text-base"
      >
        Read it on LinkedIn
      </a>
    );
  }

  return (
    <p>
      Read the original post on{" "}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 underline hover:text-blue-800"
      >
        LinkedIn
      </a>
      .
    </p>
  );
}

export default function BlogPopout({ id }) {
  const router = useRouter();

  const currentId = parseInt(id, 10);

  const blog = BlogsData.find(
    (b) => b.id === currentId
  );

  const prevBlog = BlogsData.find(
    (b) => b.id === currentId - 1
  );

  const nextBlog = BlogsData.find(
    (b) => b.id === currentId + 1
  );

  const [isFullscreen, setIsFullscreen] = useState(false);

  const scrollRef = useRef(null);

  const close = () =>
    router.replace("/blog");

  const goTo = (targetId) =>
    router.push(`/blog/${targetId}`);

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => !prev);
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        close();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    const originalOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener(
        "keydown",
        onKeyDown
      );

      document.body.style.overflow =
        originalOverflow;
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
    setIsFullscreen(false);
  }, [id]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md sm:p-4"
      onClick={close}
    >
      <div
        className={`relative flex w-full flex-col bg-gray-100 transition-all duration-300 ${
          isFullscreen
            ? "h-screen max-h-screen rounded-none"
            : "h-full sm:h-auto sm:max-h-[90vh] sm:max-w-5xl sm:rounded-lg"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fullscreen Button */}
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={
            isFullscreen
              ? "Exit full screen"
              : "Enter full screen"
          }
          title={
            isFullscreen
              ? "Exit full screen"
              : "Full screen"
          }
          className="absolute right-16 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow-lg transition hover:bg-gray-200"
        >
          {isFullscreen ? (
            <FaCompress size={16} />
          ) : (
            <FaExpand size={16} />
          )}
        </button>

        {/* Close Button */}
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          title="Close"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow-lg transition hover:bg-gray-200"
        >
          <FaTimes size={18} />
        </button>

        {/* Scrollable Content */}
        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto"
        >
          {!blog ? (
            <div className="flex flex-1 items-center justify-center p-8">
              <h2 className="text-2xl text-gray-700">
                Blog not found!
              </h2>
            </div>
          ) : (
            <div className="p-4 sm:p-8">

              {/* Hero */}
              <div
                className="flex h-48 items-center justify-center rounded-lg bg-cover bg-center text-center text-white sm:h-64"
                style={{
                  backgroundImage:
                    "url(/bg.jpg)",
                }}
              >
                <div className="rounded-md bg-black bg-opacity-40 p-4">
                  <h1 className="text-2xl font-bold sm:text-3xl md:text-4xl">
                    {blog.title}
                  </h1>

                  <p className="mt-2 text-sm md:text-base">
                    {blog.readTime}, {blog.date}
                  </p>
                </div>
              </div>

              {/* LinkedIn Badge */}
              {blog.isLinkedIn && blog.link && (
                <div className="mt-4 flex justify-center">
                  <LinkedInLink
                    href={blog.link}
                    variant="badge"
                  />
                </div>
              )}

              <div className="mt-6 sm:mx-8">

                {/* Blog Heading */}
                <div className="mb-8 flex justify-center sm:mb-16">
                  <div className="inline-block bg-red-800 p-4">
                    <h2 className="mx-2 my-1 text-center text-sm font-medium uppercase tracking-wide text-white sm:text-2xl md:text-4xl">
                      {blog.heading}
                    </h2>
                  </div>
                </div>

                {/* Blog Image + Content */}
                <div className="my-8 flex flex-col items-center gap-4">

                  <div className="mb-6 flex justify-center">
                    <img
                      src={blog.image}
                      alt={blog.title}
                      className="rounded-md shadow-lg"
                    />
                  </div>

                  {blog.content ? (
                    <div className="prose max-w-none text-justify text-sm leading-7 text-gray-700 md:text-lg">
                      <ReactMarkDown>
                        {blog.content}
                      </ReactMarkDown>

                      {blog.isLinkedIn &&
                        blog.link && (
                          <LinkedInLink
                            href={blog.link}
                            variant="inline"
                          />
                        )}
                    </div>
                  ) : (
                    <div className="text-center text-gray-700">
                      <p className="mb-4 text-sm md:text-lg">
                        The full text of this post isn't
                        available here yet.
                      </p>

                      {blog.link && (
                        <LinkedInLink
                          href={blog.link}
                          variant="button"
                        />
                      )}
                    </div>
                  )}
                </div>

                {/* Organization */}
                <div className="my-8">
                  <h3 className="mb-2 text-2xl font-semibold sm:text-3xl">
                    Organization
                  </h3>

                  <p className="text-justify leading-7 text-gray-700">
                    {blog.organizationName}
                  </p>
                </div>

                {/* Comments */}
                <CommentSection blogId={blog.id} />

                {/* Previous / Next */}
                {(prevBlog || nextBlog) && (
                  <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-8">

                    {prevBlog && (
                      <button
                        type="button"
                        onClick={() =>
                          goTo(prevBlog.id)
                        }
                        className="w-full border-2 border-yellow-500 bg-white px-8 py-2 text-lg font-light tracking-[4px] text-black transition-colors hover:bg-gray-50 sm:w-auto sm:px-16 sm:text-xl sm:tracking-[8px]"
                      >
                        Previous
                      </button>
                    )}

                    {nextBlog && (
                      <button
                        type="button"
                        onClick={() =>
                          goTo(nextBlog.id)
                        }
                        className="w-full border-2 border-yellow-500 bg-white px-8 py-2 text-lg font-light tracking-[4px] text-black transition-colors hover:bg-gray-50 sm:w-auto sm:px-16 sm:text-xl sm:tracking-[8px]"
                      >
                        Next
                      </button>
                    )}

                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}