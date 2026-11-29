"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import ReactMarkDown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import { createLowlight, common } from "lowlight";

const blogLowlight = createLowlight(common);
blogLowlight.registerAlias({ python: ["py"] });

function renderLowlightNodes(nodes, keyPrefix = "hl") {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    if (node.type === "text") {
      return node.value;
    }
    if (node.type === "element") {
      const Tag = node.tagName || "span";
      const className = Array.isArray(node.properties?.className)
        ? node.properties.className.join(" ")
        : node.properties?.className;
      return (
        <Tag key={key} className={className}>
          {node.children ? renderLowlightNodes(node.children, key) : null}
        </Tag>
      );
    }
    return null;
  });
}

const blogSanitizeSchema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames || []), "u", "del", "s"],
  attributes: {
    ...defaultSchema.attributes,
    p: [...(defaultSchema.attributes?.p || []), "style"],
    h1: [...(defaultSchema.attributes?.h1 || []), "style"],
    h2: [...(defaultSchema.attributes?.h2 || []), "style"],
    h3: [...(defaultSchema.attributes?.h3 || []), "style"],
    blockquote: [...(defaultSchema.attributes?.blockquote || []), "style"],
    img: [...(defaultSchema.attributes?.img || []), "width", "height", "style"],
    code: [...(defaultSchema.attributes?.code || []), ["className", /^language-/]],
  },
};
import {
  FaArrowLeft,
  FaArrowRight,
  FaLinkedin,
  FaClock,
} from "react-icons/fa";
import { BlogsData } from "@/data/blogsData";
import CommentSection from "@/components/Comments/CommentSection";
import { apiFetch } from "@/lib/api";

function LinkedInLink({ href, variant }) {
  if (variant === "badge") {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full bg-[#861D1D] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#6f1717]"
      >
        <FaLinkedin size={16} />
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
        className="inline-flex items-center gap-2 border-2 border-[#DFA43A] bg-white px-6 py-3 text-sm font-medium text-[#231F20] transition hover:bg-[#DFA43A]"
      >
        <FaLinkedin size={16} />
        Read it on LinkedIn
      </a>
    );
  }

  return (
    <p className="mt-8 text-sm text-gray-600">
      Read the original post on{" "}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-[#861D1D] underline underline-offset-4 hover:text-[#6f1717]"
      >
        LinkedIn
      </a>
      .
    </p>
  );
}


function parseOrganizationName(orgField, fallbackAuthor) {
  let author = fallbackAuthor || "RaSoR Team";
  let org = "Ramanujan Society of Research IITM";

  if (orgField) {
    if (typeof orgField === "object" && orgField !== null) {
      if (orgField.author) author = orgField.author;
      if (orgField.org) org = orgField.org;
    } else if (typeof orgField === "string") {
      const trimmed = orgField.trim();
      if (trimmed.startsWith("{")) {
        try {
          const parsed = JSON.parse(trimmed);
          if (parsed.author) author = parsed.author;
          if (parsed.org) org = parsed.org;
        } catch { }
      } else {
        org = trimmed;
      }
    }
  }

  return {
    author,
    org,
    toString() {
      return author || org;
    },
  };
}

export default function BlogDetail() {
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const router = useRouter();

  const staticIndex = BlogsData.findIndex(
    (item) => String(item.id) === String(id)
  );
  const staticBlog = staticIndex !== -1 ? BlogsData[staticIndex] : null;

  const [dynamicBlog, setDynamicBlog] = useState(null);
  const [loadingDynamic, setLoadingDynamic] = useState(!staticBlog);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (staticBlog || !id) {
      setLoadingDynamic(false);
      return;
    }
    let mounted = true;
    setLoadingDynamic(true);
    apiFetch(`/api/blogs/${id}`)
      .then((b) => {
        if (!mounted || !b || String(b.status || "").trim().toLowerCase() === "draft") {
          if (mounted) setDynamicBlog(null);
          return;
        }
        const orgInfo = parseOrganizationName(
          b.organizationName,
          b.authorName || b.author
        );
        setDynamicBlog({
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
          organizationName: orgInfo,
          author: orgInfo.author,
          authorName: orgInfo.author,
          isLinkedIn: Boolean(b.isLinkedIn || b.source === "linkedin"),
          link: b.linkedinUrl || b.link || "",
        });
      })
      .catch(() => {
        if (mounted) setDynamicBlog(null);
      })
      .finally(() => {
        if (mounted) setLoadingDynamic(false);
      });
    return () => {
      mounted = false;
    };
  }, [id, staticBlog]);

  const rawBlog = staticBlog || dynamicBlog;

  const blog = useMemo(() => {
    if (!rawBlog) return null;
    const orgInfo = parseOrganizationName(
      rawBlog.organizationName,
      rawBlog.author || rawBlog.authorName
    );
    return {
      ...rawBlog,
      author: orgInfo.author,
      authorName: orgInfo.author,
      organizationName: orgInfo,
    };
  }, [rawBlog]);

  const prevBlog =
    staticIndex > 0 ? BlogsData[staticIndex - 1] : null;

  const nextBlog =
    staticIndex !== -1 && staticIndex < BlogsData.length - 1
      ? BlogsData[staticIndex + 1]
      : null;

  if (loadingDynamic) {
    return (
      <main className="min-h-screen bg-[#f5f5f3] px-4 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-gray-600">Loading article...</p>
        </div>
      </main>
    );
  }

  if (!blog) {
    return (
      <main className="min-h-screen bg-[#f5f5f3] px-4 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-serif text-4xl font-semibold text-[#231F20]">
            Blog not found
          </h1>

          <p className="mt-4 text-gray-600">
            The article you&apos;re looking for could not be found.
          </p>

          <Link
            href="/blog"
            className="mt-8 inline-flex items-center gap-2 border-2 border-[#DFA43A] bg-white px-6 py-3 text-sm font-medium text-[#231F20] transition hover:bg-[#DFA43A]"
          >
            <FaArrowLeft size={13} />
            Back to Blogs
          </Link>
        </div>
      </main>
    );
  }

  const openBlog = (targetBlog) => {
    if (!targetBlog) return;
    router.push(`/blog/${targetBlog.id}`);
  };

  const relatedBlogs = BlogsData.filter(
    (item) => String(item.id) !== String(blog.id) && !item.isLinkedIn
  ).slice(0, 3);

  return (
    <main className="min-h-screen bg-[#f5f5f3]">
      <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* BACK TO BLOGS */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => router.push("/blog")}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#231F20] transition hover:text-[#861D1D]"
          >
            <FaArrowLeft size={13} />
            Back to Blogs
          </button>
        </div>

        {/* HERO */}
        <section
          className="relative flex min-h-[300px] w-full items-center justify-center overflow-hidden rounded-xl bg-cover bg-center sm:min-h-[360px] lg:min-h-[420px]"
          style={{
            backgroundImage: blog.image ? `url("${blog.image}")` : undefined,
          }}
        >
          <div className="absolute inset-0 bg-black/45" />

          <div className="relative z-10 mx-auto w-full max-w-4xl px-6 text-center sm:px-10">
            <h1 className="font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl lg:text-5xl">
              {blog.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-sm text-white/90">
              {blog.readTime && (
                <span className="inline-flex items-center gap-2">
                  <FaClock size={13} />
                  {blog.readTime}
                </span>
              )}

              {blog.date && (
                <>
                  <span className="text-white/50">•</span>
                  <span>{blog.date}</span>
                </>
              )}
            </div>
          </div>
        </section>

        {/* ARTICLE */}
        <article className="mx-auto mt-10 w-full max-w-[1000px]">
          {/* Article Header */}
          <header className="mb-8">
            {blog.heading && (
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#861D1D]">
                RaSoR • Research & Insights
              </p>
            )}

            <h2 className="font-serif text-3xl font-semibold leading-tight text-[#231F20] sm:text-4xl lg:text-[42px]">
              {blog.heading || blog.title}
            </h2>

            <div className="mt-5 h-1 w-16 bg-[#DFA43A]" />
          </header>

          {/* Featured Image */}
          {/* {blog.image && (
            <figure className="mb-10 overflow-hidden rounded-xl bg-white shadow-sm">
              <img
                src={blog.image}
                alt={blog.title}
                className="block h-auto max-h-[700px] w-full object-contain"
              />
            </figure>
          )} */}

          {/* CONTENT */}
          {blog.content ? (
            <div className="blog-prose">
              <ReactMarkDown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw, [rehypeSanitize, blogSanitizeSchema]]}
                components={{
                  code({ className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || "");
                    const rawCode = String(children).replace(/\n$/, "");
                    const isCodeBlock = Boolean(match) || String(children).includes("\n");

                    if (!isCodeBlock) {
                      return (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    }

                    const lang = match?.[1];
                    const tree =
                      lang && blogLowlight.registered(lang)
                        ? blogLowlight.highlight(lang, rawCode)
                        : blogLowlight.highlightAuto(rawCode);

                    return (
                      <code className={className} {...props}>
                        {renderLowlightNodes(tree.children)}
                      </code>
                    );
                  },
                }}
              >
                {blog.content}
              </ReactMarkDown>

              {blog.isLinkedIn && blog.link && (
                <LinkedInLink href={blog.link} variant="inline" />
              )}
            </div>
          ) : (
            <div className="rounded-xl bg-white p-8 text-center shadow-sm">
              <p className="text-base leading-7 text-gray-600">
                The full text of this post isn&apos;t available here yet.
              </p>

              {blog.link && (
                <div className="mt-6">
                  <LinkedInLink href={blog.link} variant="button" />
                </div>
              )}
            </div>
          )}

          {/* ORGANIZATION */}
          {blog.organizationName && (
            <section className="mt-14 border-t border-gray-300 pt-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#861D1D]">
                Organization
              </p>

              <h3 className="mt-3 font-serif text-2xl font-semibold text-[#231F20]">
                {blog.organizationName.author}
              </h3>
            </section>
          )}

          {/* COMMENTS */}
          <section className="mt-12 border-t border-gray-300 pt-10">
            <CommentSection blogId={blog.id} />
          </section>

          {/* PREVIOUS / NEXT */}
          {(prevBlog || nextBlog) && (
            <section className="mt-12 border-t border-gray-300 pt-8">
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Previous */}
                {prevBlog ? (
                  <button
                    type="button"
                    onClick={() => openBlog(prevBlog)}
                    className="flex items-center justify-center gap-3 rounded-lg border-2 border-[#DFA43A] bg-white px-6 py-4 text-base font-medium text-[#231F20] transition hover:bg-[#DFA43A]/10"
                  >
                    <FaArrowLeft size={14} className="text-[#861D1D]" />
                    Previous
                  </button>
                ) : (
                  <div />
                )}

                {/* Next */}
                {nextBlog ? (
                  <button
                    type="button"
                    onClick={() => openBlog(nextBlog)}
                    className="flex items-center justify-center gap-3 rounded-lg border-2 border-[#DFA43A] bg-white px-6 py-4 text-base font-medium text-[#231F20] transition hover:bg-[#DFA43A]/10"
                  >
                    Next
                    <FaArrowRight size={14} className="text-[#861D1D]" />
                  </button>
                ) : (
                  <div />
                )}
              </div>
            </section>
          )}
        </article>

        {/* RELATED BLOGS */}
        {relatedBlogs.length > 0 && (
          <section className="mx-auto mt-16 max-w-[1120px] border-t border-gray-300 pt-12 pb-14">
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#861D1D]">
                Continue Reading
              </p>

              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#231F20] sm:text-4xl">
                Related Blogs
              </h2>

              <div className="mt-3 h-1 w-16 bg-[#DFA43A]" />
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {relatedBlogs.map((relatedBlog) => (
                <Link
                  key={relatedBlog.id}
                  href={`/blog/${relatedBlog.id}`}
                  className="group overflow-hidden rounded-lg border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* FIXED IMAGE AREA */}
                  <div className="flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-gray-100">
                    <img
                      src={relatedBlog.image}
                      alt={relatedBlog.title}
                      className="h-full w-full object-contain p-1 transition duration-500 group-hover:scale-[1.02]"
                    />
                  </div>

                  <div className="p-5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                      {relatedBlog.readTime && (
                        <span>{relatedBlog.readTime}</span>
                      )}

                      {relatedBlog.date && (
                        <>
                          <span>•</span>
                          <span>{relatedBlog.date}</span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-3 line-clamp-3 font-serif text-xl font-semibold leading-snug text-[#231F20] transition group-hover:text-[#861D1D]">
                      {relatedBlog.title}
                    </h3>

                    <span className="mt-5 inline-block text-sm font-semibold text-[#861D1D]">
                      Read article →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}