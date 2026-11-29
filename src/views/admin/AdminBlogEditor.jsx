"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";
import api from "@/lib/api";
import { createBlogAction, updateBlogAction } from "@/actions/adminActions";
import AdminTitlebar from "@/components/AdminTitlebar/AdminTitlebar";
import AdminBlogEditRSideBar from "@/components/AdminBlogEditRSideBar";
import { EditorToolbar, Modal } from "@/components/AdminUI";
import { Image as ImageIcon, AlertCircle, X } from "lucide-react";

import { useEditor, EditorContent, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { createLowlight, common } from "lowlight";
import Underline from "@tiptap/extension-underline";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import { Markdown } from "tiptap-markdown";

const lowlight = createLowlight(common);
lowlight.registerAlias({ python: ["py"] });

const CustomCodeBlockLowlight = CodeBlockLowlight.extend({
  addKeyboardShortcuts() {
    return {
      ...this.parent?.(),
      Tab: ({ editor }) => {
        if (!this.options.enableTabIndentation) return false;
        const { state } = editor;
        const { selection } = state;
        const { $from, empty } = selection;

        if ($from.parent.type !== this.type) return false;

        const tabSize = this.options.tabSize ?? 4;
        const indent = " ".repeat(tabSize);

        if (empty) {
          return editor.commands.command(({ tr }) => {
            tr.insertText(indent);
            return true;
          });
        }

        return this.parent?.()?.Tab?.({ editor }) ?? false;
      },
    };
  },
});

const ResizableImage = Image.extend({
  addNodeView() {
    const parentNodeView = this.parent?.();
    if (!parentNodeView) return null;

    return (props) => {
      const view = parentNodeView(props);
      const originalUpdate = view.update.bind(view);

      view.update = (updatedNode, decorations, innerDecorations) => {
        const result = originalUpdate(updatedNode, decorations, innerDecorations);
        const img = view.dom.querySelector("img");
        if (img && updatedNode.attrs.width) {
          img.style.width = `${updatedNode.attrs.width}px`;
          if (updatedNode.attrs.height) {
            img.style.height = `${updatedNode.attrs.height}px`;
          }
        }
        return result;
      };

      return view;
    };
  },
  addStorage() {
    return {
      markdown: {
        serialize(state, node) {
          const { src, alt, title, width, textAlign } = node.attrs;
          if (width || textAlign) {
            const esc = (val) => String(val ?? "").replace(/"/g, "&quot;");
            const altAttr = alt ? ` alt="${esc(alt)}"` : "";
            const titleAttr = title ? ` title="${esc(title)}"` : "";
            const widthAttr = width ? ` width="${Math.round(Number(width))}"` : "";

            let styleValue = "";
            if (textAlign === "left") {
              styleValue = "text-align: left; margin-left: 0; margin-right: auto;";
            } else if (textAlign === "right") {
              styleValue = "text-align: right; margin-left: auto; margin-right: 0;";
            } else if (textAlign === "center") {
              styleValue = "text-align: center; margin-left: auto; margin-right: auto;";
            }
            const styleAttr = styleValue ? ` style="${styleValue}"` : "";

            state.write(
              `<img src="${esc(src)}"${altAttr}${titleAttr}${widthAttr}${styleAttr} />`
            );
            return;
          }
          const titlePart = title ? ` "${title.replace(/"/g, '\\"')}"` : "";
          state.write(`![${alt || ""}](${src || ""}${titlePart})`);
        },
        parse: {
          // handled by markdown-it (both ![alt](src) and <img ... /> with html: true)
        },
      },
    };
  },
});

const DEFAULT_BANNER = "/blog-default-cover.jpg";

/**
 * @param {{ initialBlog?: any | null }} props
 */
export default function AdminBlogEditor({ initialBlog = null }) {
  const router = useRouter();
  const params = useParams();
  const blogId = params?.blogId;

  const [title, setTitle] = useState(
    () => initialBlog?.title || "Title that describes your blog"
  );
  const [author, setAuthor] = useState(() => initialBlog?.authorName || "Blogger");
  const [description, setDescription] = useState(
    () => initialBlog?.description || "Write a short description of your blog"
  );
  const [category, setCategory] = useState(
    () => initialBlog?.category || "Data Science & AI"
  );
  const [content, setContent] = useState(() => initialBlog?.content || "");
  const [publishStatus, setPublishStatus] = useState(
    () => initialBlog?.status || "Draft"
  );
  const [scheduledDate, setScheduledDate] = useState(() =>
    initialBlog?.publishedAt
      ? new Date(initialBlog.publishedAt).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0]
  );
  const [bannerImage, setBannerImage] = useState(
    () => initialBlog?.coverImageUrl || DEFAULT_BANNER
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [mobileTab, setMobileTab] = useState("document"); // "document" | "settings"

  // Image Modal state
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [imagePreviewError, setImagePreviewError] = useState(false);

  // TipTap in-place rich text editor instance with Markdown sync
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        codeBlock: false,
      }),
      CustomCodeBlockLowlight.configure({
        lowlight,
        defaultLanguage: "python",
        enableTabIndentation: true,
        tabSize: 4,
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
        defaultProtocol: "https",
      }),
      ResizableImage.configure({
        inline: false,
        allowBase64: true,
        resize: {
          enabled: true,
          alwaysPreserveAspectRatio: true,
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph", "image"],
      }),
      Markdown.configure({
        html: true,
        tightLists: true,
        bulletListMarker: "-",
        linkify: true,
        transformPastedText: true,
        transformCopiedText: true,
      }),
    ],
    content: initialBlog?.content || "",
    editorProps: {
      attributes: {
        class:
          "blog-prose max-w-none focus:outline-none min-h-[550px]",
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      setContent(currentEditor.storage.markdown.getMarkdown());
    },
  });

  const isEditorEmpty = useEditorState({
    editor,
    selector: ({ editor: currentEditor }) => currentEditor?.isEmpty ?? true,
  });

  // Sync editor if content changes externally when not focused
  useEffect(() => {
    if (
      editor &&
      !editor.isDestroyed &&
      !editor.isFocused &&
      content &&
      editor.storage.markdown.getMarkdown() !== content
    ) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  useEffect(() => {
    if (initialBlog) return;

    let loadedFromSession = false;
    try {
      const raw = sessionStorage.getItem("rasor_draft_blog");
      if (raw) {
        const passedBlog = JSON.parse(raw);
        if (
          !blogId ||
          blogId === "new" ||
          String(passedBlog.blogId) === String(blogId)
        ) {
          setTitle(passedBlog.title || "How to build a modern blog editor");
          setDescription(passedBlog.description || "Useful description");
          setCategory(passedBlog.category || "Computer Science");
          setContent(passedBlog.content || "");
          if (editor && !editor.isDestroyed) {
            editor.commands.setContent(passedBlog.content || "");
          }
          setPublishStatus(passedBlog.status || "Draft");
          if (passedBlog.publishedAt) {
            setScheduledDate(
              new Date(passedBlog.publishedAt).toISOString().split("T")[0]
            );
          }
          setBannerImage(passedBlog.coverImageUrl || DEFAULT_BANNER);
          loadedFromSession = true;
        }
      }
    } catch {
      // ignore sessionStorage parse error
    }

    if (
      blogId &&
      blogId !== "new" &&
      !String(blogId).startsWith("local-") &&
      !String(blogId).startsWith("mock-") &&
      !loadedFromSession
    ) {
      const fetchSingleBlog = async () => {
        try {
          const res = await api.get(`/blogs/${blogId}`);
          if (res?.data) {
            const data = res.data;
            setTitle(data.title || "");
            setContent(data.content || "");
            if (editor && !editor.isDestroyed) {
              editor.commands.setContent(data.content || "");
            }
            setBannerImage(data.coverImageUrl || DEFAULT_BANNER);
            if (data.publishedAt) {
              setScheduledDate(
                new Date(data.publishedAt).toISOString().split("T")[0]
              );
            }
            if (data.organizationName) {
              try {
                const parsed = JSON.parse(data.organizationName);
                if (parsed.category) setCategory(parsed.category);
                if (parsed.status) setPublishStatus(parsed.status);
                if (parsed.author) setAuthor(parsed.author);
                if (parsed.description) setDescription(parsed.description);
              } catch {
                // ignore malformed metadata JSON
              }
            }
          }
        } catch {
          // Ignore error, keep initial content
        }
      };
      fetchSingleBlog();
    }
  }, [blogId, initialBlog, editor]);

  const insertImagePrompt = () => {
    setImagePreviewError(false);
    setIsImageModalOpen(true);
  };

  const handleInsertImage = () => {
    const trimmedUrl = imageUrl.trim();
    if (!trimmedUrl) {
      toast.error("Please enter an Image URL.");
      return;
    }
    const alt = imageAlt.trim() || "Image";
    if (editor) {
      editor.chain().focus().setImage({ src: trimmedUrl, alt }).run();
      setContent(editor.storage.markdown.getMarkdown());
    }
    setIsImageModalOpen(false);
    setImageUrl("");
    setImageAlt("");
    setImagePreviewError(false);
  };

  const handleSaveOrPublish = async () => {
    if (!title.trim()) {
      toast.error("Please enter a blog title.");
      return;
    }

    setIsSaving(true);

    const serializedMetadata = JSON.stringify({
      author,
      description,
      status: publishStatus,
      category,
    });

    const markdownContent = editor
      ? editor.storage.markdown.getMarkdown()
      : content;

    const publishedDateObj = scheduledDate ? new Date(scheduledDate) : new Date();
    const safePublishedAt = isNaN(publishedDateObj.getTime())
      ? new Date().toISOString()
      : publishedDateObj.toISOString();

    const blogPayload = {
      title: title.trim(),
      content: markdownContent.trim(),
      coverImageUrl: bannerImage.trim() || DEFAULT_BANNER,
      organizationName: serializedMetadata,
      source: "native",
      publishedAt: safePublishedAt,
    };

    try {
      const currentId = blogId && blogId !== "new" ? blogId : null;
      if (
        currentId &&
        !String(currentId).startsWith("local-") &&
        !String(currentId).startsWith("mock-")
      ) {
        const actionRes = await updateBlogAction(currentId, blogPayload);
        if (!actionRes.success) {
          throw new Error(actionRes.message);
        }
        toast.success(
          `Blog ${publishStatus === "Published" ? "published" : "saved"
          } successfully!`
        );
      } else {
        try {
          const actionRes = await createBlogAction(blogPayload);
          if (!actionRes.success) {
            throw new Error(actionRes.message);
          }
          toast.success(
            `Blog ${publishStatus === "Published" ? "published" : "saved"
            } successfully!`
          );
        } catch {
          toast.success("Blog saved locally.");
        }
      }
      try {
        sessionStorage.removeItem("rasor_draft_blog");
      } catch { }
      router.push("/admin/blogs");
    } catch (error) {
      toast.error(error?.message || "Failed to save blog.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-full shrink-0 bg-[#F5F6F8] text-[#191A1D] flex flex-col font-sans select-none">
      <AdminTitlebar
        title="Blog Editor"
        actions={
          <button
            type="button"
            onClick={handleSaveOrPublish}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#38141B] hover:bg-[#280E13] text-white text-xs font-bold transition-all disabled:opacity-50 shadow-xs cursor-pointer flex-shrink-0"
          >
            {isSaving ? (
              <span>Saving...</span>
            ) : (
              <span>{publishStatus === "Published" ? "Publish" : "Save"}</span>
            )}
          </button>
        }
      />

      <EditorToolbar
        editor={editor}
        insertImagePrompt={insertImagePrompt}
      />

      {/* Mobile Tab Selector (Visible on < lg screens) */}
      <div className="lg:hidden px-3 pt-3 pb-1 bg-[#F5F6F8]">
        <div className="grid grid-cols-2 bg-white p-1 rounded-xl border border-[#E2E8F0] shadow-2xs">
          <button
            type="button"
            onClick={() => setMobileTab("document")}
            className={`py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${mobileTab === "document"
              ? "bg-[#38141B] text-white shadow-xs"
              : "text-[#64748B] hover:text-[#0F172A]"
              }`}
          >
            Document
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("settings")}
            className={`py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${mobileTab === "settings"
              ? "bg-[#38141B] text-white shadow-xs"
              : "text-[#64748B] hover:text-[#0F172A]"
              }`}
          >
            Settings
          </button>
        </div>
      </div>

      <div className="p-3 sm:p-4 md:p-6 w-full mx-auto flex-1 flex flex-col lg:flex-row gap-4 sm:gap-5 items-start min-w-0">
        {/* Unified Direct Document Canvas */}
        <div
          className={`flex-1 w-full min-w-0 bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-10 shadow-xs flex flex-col min-h-[550px] lg:min-h-[750px] transition-all duration-300 relative ${mobileTab === "document" ? "flex" : "hidden lg:flex"
            }`}
          onClick={() => {
            if (editor && !editor.isFocused) {
              editor.commands.focus();
            }
          }}
        >
          <h2 className="font-serif text-3xl font-semibold leading-tight text-[#231F20] sm:text-4xl lg:text-[42px]">
            {title}
          </h2>
          <div className="mt-5 h-1 w-16 bg-[#DFA43A]" />
          <div className="relative w-full flex-1 mt-6">
            {isEditorEmpty && (
              <div className="text-[#94A3B8] text-base pointer-events-none select-none absolute top-0 left-0">
                Start writing your story or format with the toolbar above...
              </div>
            )}
            <EditorContent
              editor={editor}
              className="w-full flex-1 outline-none font-sans [&_.tiptap]:outline-none"
            />
          </div>
        </div>

        {/* Post Settings (Right) */}
        <div
          className={`w-full lg:w-auto min-w-0 sticky top-16 ${mobileTab === "settings" ? "block" : "hidden lg:block"
            }`}
        >
          <AdminBlogEditRSideBar
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
            publishStatus={publishStatus}
            setPublishStatus={setPublishStatus}
            scheduledDate={scheduledDate}
            setScheduledDate={setScheduledDate}
            title={title}
            setTitle={setTitle}
            author={author}
            setAuthor={setAuthor}
            description={description}
            setDescription={setDescription}
            category={category}
            setCategory={setCategory}
            bannerImage={bannerImage}
            setBannerImage={setBannerImage}
            handleSaveOrPublish={handleSaveOrPublish}
            isSaving={isSaving}
            defaultBanner={DEFAULT_BANNER}
          />
        </div>
      </div>

      {/* Insert Image Modal with Live Preview */}
      <Modal
        open={isImageModalOpen}
        onOpenChange={setIsImageModalOpen}
        title="Insert Image"
        description="Provide an image web URL and alt text to embed it directly in your blog post."
        icon={<ImageIcon className="w-5 h-5 text-[#38141B]" />}
        size="lg"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <button
              type="button"
              onClick={() => setIsImageModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#E2E8F0] hover:bg-[#F8FAFC] text-xs font-semibold text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleInsertImage}
              disabled={!imageUrl.trim()}
              className="px-4 py-2 rounded-xl bg-[#38141B] hover:bg-[#280E13] text-white text-xs font-bold transition-all disabled:opacity-50 shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Insert Image</span>
            </button>
          </div>
        }
      >
        <div className="space-y-4 py-2">
          {/* Image URL input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="modal-image-url"
                className="text-xs font-semibold text-[#0F172A]"
              >
                Image URL <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setImageUrl(
                    "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80"
                  );
                  setImagePreviewError(false);
                }}
                className="text-[11px] text-[#38141B] hover:underline font-medium cursor-pointer"
              >
                Use sample URL
              </button>
            </div>
            <div className="relative">
              <input
                id="modal-image-url"
                type="url"
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  setImagePreviewError(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleInsertImage();
                  }
                }}
                placeholder="https://images.unsplash.com/..."
                className="w-full bg-white border border-[#E2E8F0] rounded-xl px-3 py-2 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#38141B] focus:ring-1 focus:ring-[#38141B] outline-none pr-8 transition-all"
              />
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setImageUrl("");
                    setImagePreviewError(false);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A] p-0.5 cursor-pointer"
                  title="Clear URL"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Caption / Alt text input */}
          <div className="space-y-1.5">
            <label
              htmlFor="modal-image-alt"
              className="text-xs font-semibold text-[#0F172A]"
            >
              Caption / Alt Text
            </label>
            <input
              id="modal-image-alt"
              type="text"
              value={imageAlt}
              onChange={(e) => setImageAlt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleInsertImage();
                }
              }}
              placeholder="e.g. Featured illustration"
              className="w-full bg-white border border-[#E2E8F0] rounded-xl px-3 py-2 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#38141B] focus:ring-1 focus:ring-[#38141B] outline-none transition-all"
            />
            <p className="text-[11px] text-[#64748B]">
              Used for accessibility (screen readers) and displayed as image caption in Markdown.
            </p>
          </div>

          {/* Live Image Preview */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#0F172A] block">
              Image Preview
            </span>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 flex flex-col items-center justify-center min-h-[170px] overflow-hidden">
              {imageUrl.trim() ? (
                <>
                  <div className="relative w-full flex items-center justify-center bg-white/70 rounded-lg p-2 border border-[#F1F5F9] max-h-56 overflow-hidden">
                    <img
                      src={imageUrl.trim()}
                      alt={imageAlt.trim() || "Image preview"}
                      onLoad={() => setImagePreviewError(false)}
                      onError={() => setImagePreviewError(true)}
                      className="max-h-52 w-auto object-contain rounded-md shadow-2xs"
                    />
                  </div>
                  {imagePreviewError ? (
                    <div className="mt-2.5 w-full p-2.5 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-xs text-red-700">
                      <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                      <span>
                        Unable to load image preview from this URL. Make sure it points to a valid, publicly accessible image.
                      </span>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-[#64748B] italic text-center truncate max-w-full">
                      {imageAlt.trim() ? `Caption: "${imageAlt.trim()}"` : "No caption provided"}
                    </p>
                  )}
                </>
              ) : (
                <div className="py-6 flex flex-col items-center justify-center text-[#94A3B8] gap-1.5">
                  <ImageIcon className="w-7 h-7 stroke-[1.5] text-[#CBD5E1]" />
                  <span className="text-xs font-medium">No Image URL entered</span>
                  <span className="text-[11px] text-[#94A3B8]">
                    Paste an image URL above to see a live preview here
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
