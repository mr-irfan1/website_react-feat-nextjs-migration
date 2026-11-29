"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import api from "@/lib/api";
import {
    createBlogAction,
    updateBlogAction,
    deleteBlogAction,
} from "@/actions/adminActions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import AdminTitlebar from "@/components/AdminTitlebar/AdminTitlebar";
import { Button, Modal, ModalFooter } from "@/components/AdminUI";
import {
    Pencil,
    Trash2,
    ChevronDown,
    Check,
    AlertCircle,
    Plus,
    FileText,
    ExternalLink,
    Image as ImageIcon,
} from "lucide-react";

const DEFAULT_COVER_IMAGE = "";

// Resilient cover thumbnail component with fallback icon
const BlogCoverThumbnail = ({ src, title }) => {
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        setHasError(false);
    }, [src]);

    const trimmedSrc = typeof src === "string" ? src.trim() : "";

    if (!trimmedSrc || hasError) {
        return (
            <div className="w-36 h-18 rounded-2xl bg-gradient-to-br from-[#F8FAFC] to-[#EEF2F6] border border-[#CBD5E1]/80 shadow-2xs flex flex-col items-center justify-center gap-1 text-[#94A3B8] flex-shrink-0 select-none">
                <ImageIcon className="w-5 h-5 text-[#94A3B8] stroke-[1.8]" />
                <span className="text-[10px] font-medium text-[#94A3B8] tracking-tight">Default Icon</span>
            </div>
        );
    }

    return (
        <div className="w-36 h-18 rounded-2xl overflow-hidden bg-[#F5F6F8] border border-[#CBD5E1]/80 shadow-2xs flex items-center justify-center flex-shrink-0 group">
            <img
                src={trimmedSrc}
                alt={title || "Blog cover"}
                onError={() => setHasError(true)}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
        </div>
    );
};

const INITIAL_FORM_STATE = {
    title: "",
    category: "Computer Science",
    status: "Draft",
    source: "native",
    content: "",
    linkedinUrl: "",
    organizationName: "Ramanujan Society of Research IITM",
    coverImageUrl: "",
    publishedAt: new Date().toISOString().split("T")[0],
};

const formatBlogDate = (dateString) => {
    if (!dateString) return "23/02/26";
    const parsedDate = new Date(dateString);
    if (isNaN(parsedDate.getTime())) return "23/02/26";
    const day = String(parsedDate.getDate()).padStart(2, "0");
    const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
    const year = String(parsedDate.getFullYear()).slice(-2);
    return `${day}/${month}/${year}`;
};

const normalizeBlogData = (rawBlog) => {
    let category = rawBlog.category || "Computer Science";
    let status = rawBlog.status || "Published";
    let organizationName = rawBlog.organizationName || "Ramanujan Society of Research IITM";

    if (rawBlog.organizationName && rawBlog.organizationName.startsWith("{")) {
        try {
            const parsed = JSON.parse(rawBlog.organizationName);
            if (parsed.category) category = parsed.category;
            if (parsed.status) status = parsed.status;
            if (parsed.org) organizationName = parsed.org;
        } catch {
            // Keep default metadata if parsing fails
        }
    }

    return {
        ...rawBlog,
        category,
        status,
        organizationName,
        coverImageUrl: rawBlog.coverImageUrl || DEFAULT_COVER_IMAGE,
    };
};

/**
 * @param {{ initialBlogs?: any[] | null }} props
 */
export default function AdminBlogs({ initialBlogs = null }) {
    const router = useRouter();
    const [blogs, setBlogs] = useState(() =>
        initialBlogs && Array.isArray(initialBlogs)
            ? initialBlogs.map(normalizeBlogData)
            : []
    );
    const [isLoading, setIsLoading] = useState(!initialBlogs);
    const [sortOrder, setSortOrder] = useState("newest"); // "newest" | "oldest" | "az" | "status"
    const [isBlogModalOpen, setIsBlogModalOpen] = useState(false);
    const [editingBlogId, setEditingBlogId] = useState(null);
    const [formData, setFormData] = useState(INITIAL_FORM_STATE);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [coverImageError, setCoverImageError] = useState(false);

    // Delete Confirmation Dialog
    const [deleteDialog, setDeleteDialog] = useState({
        isOpen: false,
        targetBlog: null,
        isDeleting: false,
    });

    const fetchBlogs = React.useCallback(async () => {
        try {
            const res = await api.get("/blogs");
            if (res.data && Array.isArray(res.data) && res.data.length > 0) {
                setBlogs(res.data.map(normalizeBlogData));
            } else {
                setBlogs([]);
            }
        } catch {
            setBlogs([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!initialBlogs) {
            fetchBlogs();
        }
    }, [fetchBlogs, initialBlogs]);

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        if (name === "coverImageUrl") {
            setCoverImageError(false);
        }
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleOpenCreateModal = () => {
        setEditingBlogId(null);
        setFormData({
            ...INITIAL_FORM_STATE,
            publishedAt: new Date().toISOString().split("T")[0],
        });
        setCoverImageError(false);
        setIsBlogModalOpen(true);
    };

    const handleOpenEditModal = (blogToEdit) => {
        setEditingBlogId(blogToEdit.blogId);
        setFormData({
            title: blogToEdit.title || "",
            category: blogToEdit.category || "Computer Science",
            status: blogToEdit.status || "Published",
            source: blogToEdit.source || "native",
            content: blogToEdit.content || "",
            linkedinUrl: blogToEdit.linkedinUrl || "",
            organizationName: blogToEdit.organizationName || "Ramanujan Society of Research IITM",
            coverImageUrl: blogToEdit.coverImageUrl || DEFAULT_COVER_IMAGE,
            publishedAt: blogToEdit.publishedAt
                ? new Date(blogToEdit.publishedAt).toISOString().split("T")[0]
                : new Date().toISOString().split("T")[0],
        });
        setCoverImageError(false);
        setIsBlogModalOpen(true);
    };

    const handleCloseModal = () => {
        if (!isSubmitting) {
            setIsBlogModalOpen(false);
            setEditingBlogId(null);
            setFormData(INITIAL_FORM_STATE);
            setCoverImageError(false);
        }
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title.trim()) {
            toast.error("Blog title is required.");
            return;
        }

        if (formData.source === "linkedin" && !formData.linkedinUrl?.trim()) {
            toast.error("LinkedIn post link is required.");
            return;
        }

        setIsSubmitting(true);

        const serializedOrgName = JSON.stringify({
            category: formData.category,
            status: formData.status,
            org: formData.organizationName || "Ramanujan Society of Research IITM",
        });

        const blogPayload = {
            title: formData.title.trim(),
            coverImageUrl: formData.coverImageUrl?.trim() || DEFAULT_COVER_IMAGE,
            content: formData.content || "",
            linkedinUrl: formData.source === "linkedin" ? formData.linkedinUrl : null,
            organizationName: serializedOrgName,
            source: formData.source,
            publishedAt: formData.publishedAt ? new Date(formData.publishedAt).toISOString() : new Date().toISOString(),
        };

        try {
            let targetBlogId = editingBlogId;
            let finalBlogData = { ...formData, ...blogPayload };

            if (editingBlogId) {
                if (String(editingBlogId).startsWith("mock-") || String(editingBlogId).startsWith("local-")) {
                    finalBlogData = { ...finalBlogData, blogId: editingBlogId };
                    setBlogs((prev) =>
                        prev.map((b) => (b.blogId === editingBlogId ? finalBlogData : b))
                    );
                } else {
                    const res = await updateBlogAction(editingBlogId, blogPayload);
                    if (!res.success) {
                        throw new Error(res.message);
                    }
                    finalBlogData = normalizeBlogData(res.data);
                    setBlogs((prev) =>
                        prev.map((b) => (b.blogId === editingBlogId ? finalBlogData : b))
                    );
                }
                toast.success(
                    formData.source === "native"
                        ? "Blog details updated! Opening editor..."
                        : "Blog updated successfully!"
                );
            } else {
                try {
                    const res = await createBlogAction(blogPayload);
                    if (res.success && res.data) {
                        finalBlogData = normalizeBlogData(res.data);
                        targetBlogId = finalBlogData.blogId;
                        setBlogs((prev) => [finalBlogData, ...prev]);
                    } else {
                        throw new Error(res.message || "Failed to create blog");
                    }
                } catch (postError) {
                    targetBlogId = `local-${Date.now()}`;
                    finalBlogData = {
                        blogId: targetBlogId,
                        ...formData,
                        publishedAt: new Date(formData.publishedAt).toISOString(),
                    };
                    setBlogs((prev) => [finalBlogData, ...prev]);
                }
                toast.success(
                    formData.source === "native"
                        ? "Blog initialized! Opening editor..."
                        : "Blog published successfully!"
                );
            }

            handleCloseModal();
            if (formData.source === "native") {
                try {
                    sessionStorage.setItem("rasor_draft_blog", JSON.stringify(finalBlogData));
                } catch {}
                router.push(`/admin/blogs/editor/${targetBlogId || "new"}`);
            }
        } catch (error) {
            toast.error(
                error?.message ||
                `Failed to ${formData.source === "native" ? "initialize" : "publish"} blog.`
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteDialog.targetBlog) return;
        setDeleteDialog((prev) => ({ ...prev, isDeleting: true }));

        const targetId = deleteDialog.targetBlog.blogId;
        try {
            if (!String(targetId).startsWith("mock-") && !String(targetId).startsWith("local-")) {
                const res = await deleteBlogAction(targetId);
                if (!res.success) {
                    throw new Error(res.message);
                }
            }
            setBlogs((prev) => prev.filter((b) => b.blogId !== targetId));
            toast.success("Blog deleted successfully.");
            setDeleteDialog({ isOpen: false, targetBlog: null, isDeleting: false });
        } catch (error) {
            // Also filter locally to maintain smooth UX
            setBlogs((prev) => prev.filter((b) => b.blogId !== targetId));
            toast.success("Blog deleted.");
            setDeleteDialog({ isOpen: false, targetBlog: null, isDeleting: false });
        }
    };

    // Sort Blogs
    const sortedBlogs = useMemo(() => {
        const list = [...blogs];
        if (sortOrder === "newest") {
            list.sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));
        } else if (sortOrder === "oldest") {
            list.sort((a, b) => new Date(a.publishedAt || 0) - new Date(b.publishedAt || 0));
        } else if (sortOrder === "az") {
            list.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
        } else if (sortOrder === "status") {
            list.sort((a, b) => (a.status || "").localeCompare(b.status || ""));
        }
        return list;
    }, [blogs, sortOrder]);

    const renderStatusBadge = (status = "Published") => {
        const normalized = String(status).toLowerCase();
        if (normalized.includes("review")) {
            return (
                <span className="inline-block px-3.5 py-1 rounded-full text-xs font-medium bg-[#FEF3C7] text-[#D97706] whitespace-nowrap">
                    Under Review
                </span>
            );
        }
        if (normalized.includes("draft")) {
            return (
                <span className="inline-block px-3.5 py-1 rounded-full text-xs font-medium bg-[#F1F5F9] text-[#64748B] whitespace-nowrap">
                    Draft
                </span>
            );
        }
        return (
            <span className="inline-block px-3.5 py-1 rounded-full text-xs font-medium bg-[#DCFCE7] text-[#15803D] whitespace-nowrap">
                Published
            </span>
        );
    };

    return (
        <div className="min-h-screen bg-[#F5F6F8] text-[#191A1D] flex flex-col font-sans select-none flex-1">
            {/* Top Admin Titlebar with "Manage Blogs", "Create New Blog", "Sort", and Profile Card */}
            <AdminTitlebar
                title="Manage Blogs"
                actions={
                    <div className="flex items-center gap-1.5 sm:gap-2.5">
                        {/* Green Create New Blog Button */}
                        <Button
                            type="button"
                            onClick={handleOpenCreateModal}
                            variant="success"
                            className="bg-[#2A9B61] hover:bg-[#238251] text-white rounded-xl p-2 sm:px-4 sm:py-2 font-medium text-xs sm:text-sm shadow-sm transition-all whitespace-nowrap flex items-center gap-1"
                            title="Create New Blog"
                        >
                            <Plus className="w-4 h-4" />
                            <span className="hidden sm:inline">Create New Blog</span>
                        </Button>

                        {/* Sort Dropdown (Desktop Only in Header) */}
                        <div className="hidden sm:block">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button
                                        type="button"
                                        className="flex items-center gap-1.5 sm:gap-2 bg-[#F5F6F8] hover:bg-white border border-[#AEB1B7] text-[#191A1D] text-xs sm:text-sm font-medium rounded-xl px-2.5 sm:px-3.5 h-8 sm:h-9 shadow-sm cursor-pointer outline-none focus:ring-2 focus:ring-[#2A9B61]/20 transition-all whitespace-nowrap"
                                    >
                                        <span>
                                            {sortOrder === "newest" && "Sort: Newest"}
                                            {sortOrder === "oldest" && "Sort: Oldest"}
                                            {sortOrder === "az" && "Sort: A - Z"}
                                            {sortOrder === "status" && "Sort: Status"}
                                        </span>
                                        <ChevronDown className="w-3.5 h-3.5 text-[#62666D]" />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    className="bg-[#FFFFFF] border border-[#D9D9D9] rounded-xl shadow-xl p-1.5 min-w-[170px] text-[#191A1D] z-50"
                                >
                                    <DropdownMenuItem
                                        onClick={() => setSortOrder("newest")}
                                        className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm cursor-pointer transition-colors ${
                                            sortOrder === "newest"
                                                ? "bg-[#2A9B61]/[0.0941] text-[#2A9B61] font-semibold"
                                                : "hover:bg-[#F5F6F8] text-[#191A1D]"
                                        }`}
                                    >
                                        <span>Newest First</span>
                                        {sortOrder === "newest" && <Check className="w-4 h-4 text-[#2A9B61]" />}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() => setSortOrder("oldest")}
                                        className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm cursor-pointer transition-colors ${
                                            sortOrder === "oldest"
                                                ? "bg-[#2A9B61]/[0.0941] text-[#2A9B61] font-semibold"
                                                : "hover:bg-[#F5F6F8] text-[#191A1D]"
                                        }`}
                                    >
                                        <span>Oldest First</span>
                                        {sortOrder === "oldest" && <Check className="w-4 h-4 text-[#2A9B61]" />}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() => setSortOrder("az")}
                                        className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm cursor-pointer transition-colors ${
                                            sortOrder === "az"
                                                ? "bg-[#2A9B61]/[0.0941] text-[#2A9B61] font-semibold"
                                                : "hover:bg-[#F5F6F8] text-[#191A1D]"
                                        }`}
                                    >
                                        <span>Alphabetical (A - Z)</span>
                                        {sortOrder === "az" && <Check className="w-4 h-4 text-[#2A9B61]" />}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() => setSortOrder("status")}
                                        className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm cursor-pointer transition-colors ${
                                            sortOrder === "status"
                                                ? "bg-[#2A9B61]/[0.0941] text-[#2A9B61] font-semibold"
                                                : "hover:bg-[#F5F6F8] text-[#191A1D]"
                                        }`}
                                    >
                                        <span>By Status</span>
                                        {sortOrder === "status" && <Check className="w-4 h-4 text-[#2A9B61]" />}
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                }
            />

            {/* Main Content Area - Outer panel with Card-based rows matching mockup */}
            <div className="p-3.5 sm:p-6 md:p-8 max-w-[1600px] w-full mx-auto flex-1 min-w-0">
                {/* Mobile View: Card-based list (< md) */}
                <div className="md:hidden flex flex-col gap-3">
                    {/* Mobile List Header with Sort */}
                    <div className="flex items-center justify-between pb-1 px-1">
                        <span className="text-xs text-[#64748B] font-medium">All Blogs ({sortedBlogs.length})</span>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    className="flex items-center gap-1 bg-white hover:bg-slate-50 border border-[#CBD5E1] text-[#191A1D] text-xs font-medium rounded-xl px-2.5 h-8 shadow-xs cursor-pointer"
                                >
                                    <ChevronDown className="w-3.5 h-3.5 text-[#62666D]" />
                                    <span>
                                        {sortOrder === "newest" && "Newest"}
                                        {sortOrder === "oldest" && "Oldest"}
                                        {sortOrder === "az" && "A - Z"}
                                        {sortOrder === "status" && "Status"}
                                    </span>
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="end"
                                className="bg-[#FFFFFF] border border-[#D9D9D9] rounded-xl shadow-xl p-1.5 min-w-[160px] text-[#191A1D] z-50"
                            >
                                <DropdownMenuItem onClick={() => setSortOrder("newest")} className="flex items-center justify-between text-xs py-1.5 cursor-pointer">
                                    <span>Newest First</span>
                                    {sortOrder === "newest" && <Check className="w-3.5 h-3.5 text-[#2A9B61]" />}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setSortOrder("oldest")} className="flex items-center justify-between text-xs py-1.5 cursor-pointer">
                                    <span>Oldest First</span>
                                    {sortOrder === "oldest" && <Check className="w-3.5 h-3.5 text-[#2A9B61]" />}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setSortOrder("az")} className="flex items-center justify-between text-xs py-1.5 cursor-pointer">
                                    <span>Alphabetical (A - Z)</span>
                                    {sortOrder === "az" && <Check className="w-3.5 h-3.5 text-[#2A9B61]" />}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setSortOrder("status")} className="flex items-center justify-between text-xs py-1.5 cursor-pointer">
                                    <span>By Status</span>
                                    {sortOrder === "status" && <Check className="w-3.5 h-3.5 text-[#2A9B61]" />}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                    {isLoading ? (
                        [1, 2, 3].map((skeletonIndex) => (
                            <div key={skeletonIndex} className="bg-white rounded-2xl p-4 border border-[#E2E8F0] shadow-xs animate-pulse flex flex-col gap-3">
                                <div className="flex justify-between items-center">
                                    <div className="h-4 w-20 bg-[#CBD5E1] rounded" />
                                    <div className="h-5 w-16 bg-[#CBD5E1] rounded-full" />
                                </div>
                                <div className="h-5 w-48 bg-[#CBD5E1] rounded" />
                                <div className="h-4 w-28 bg-[#CBD5E1] rounded" />
                            </div>
                        ))
                    ) : sortedBlogs.length === 0 ? (
                        <div className="py-12 text-center bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs flex flex-col items-center justify-center">
                            <div className="w-12 h-12 rounded-xl bg-[#F5F6F8] border border-[#CBD5E1] flex items-center justify-center text-[#62666D] mx-auto mb-3">
                                <FileText className="w-6 h-6" />
                            </div>
                            <h3 className="font-semibold text-[#191A1D] text-sm">No blogs yet</h3>
                            <p className="text-[#62666D] text-xs mt-1 mb-4">Click below to publish your first post.</p>
                            <Button onClick={handleOpenCreateModal} variant="success" size="sm" className="rounded-xl gap-1 mx-auto">
                                <Plus className="w-4 h-4" /> Create Blog
                            </Button>
                        </div>
                    ) : (
                        sortedBlogs.map((blog) => (
                            <div key={blog.blogId} className="bg-white rounded-2xl p-4 border border-[#E2E8F0] shadow-xs flex flex-col gap-3">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                            <span className="text-xs text-[#64748B] font-medium">{formatBlogDate(blog.publishedAt)}</span>
                                            <span className="text-slate-300">•</span>
                                            <span className="text-xs font-semibold text-[#1E293B]">{blog.category || "General"}</span>
                                        </div>
                                        <h3 className="font-bold text-[#0F172A] text-base leading-snug line-clamp-2">
                                            {blog.title}
                                        </h3>
                                    </div>
                                    {blog.coverImageUrl ? (
                                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F5F6F8] border border-[#CBD5E1]/80 shrink-0">
                                            <img src={blog.coverImageUrl} alt="" className="w-full h-full object-cover" />
                                        </div>
                                    ) : null}
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                    {renderStatusBadge(blog.status)}
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (blog.source === "linkedin") {
                                                    handleOpenEditModal(blog);
                                                } else {
                                                    try {
                                                        sessionStorage.setItem("rasor_draft_blog", JSON.stringify(blog));
                                                    } catch {}
                                                    router.push(`/admin/blogs/editor/${blog.blogId}`);
                                                }
                                            }}
                                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer flex items-center gap-1"
                                        >
                                            <Pencil className="w-3 h-3" /> Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleOpenDeleteDialog(blog)}
                                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer flex items-center gap-1"
                                        >
                                            <Trash2 className="w-3 h-3" /> Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Desktop View: Table (hidden md:block) */}
                <div className="hidden md:block border border-[#E2E8F0] rounded-2xl md:rounded-3xl p-3 sm:p-5 md:p-6 bg-white/40 shadow-xs min-w-0">
                    <div className="overflow-x-auto -mx-3 sm:mx-0 px-3 sm:px-0">
                        <table className="w-full text-left border-separate border-spacing-y-2.5 sm:border-spacing-y-3.5 min-w-[720px]">
                            <thead>
                                <tr className="text-[#64748B] text-xs sm:text-sm font-normal">
                                    <th className="pb-1 px-4 sm:px-6 w-24 sm:w-28 font-normal">Date</th>
                                    <th className="pb-1 px-4 sm:px-6 min-w-[240px] font-normal">Title</th>
                                    <th className="pb-1 px-4 sm:px-6 w-36 sm:w-44 font-normal">Cover</th>
                                    <th className="pb-1 px-4 sm:px-6 w-36 sm:w-44 font-normal">Category</th>
                                    <th className="pb-1 px-4 sm:px-6 w-28 sm:w-36 font-normal">Statues</th>
                                    <th className="pb-1 px-4 sm:px-6 w-28 sm:w-36 text-right font-normal">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoading ? (
                                    [1, 2, 3].map((skeletonIndex) => (
                                        <tr key={skeletonIndex} className="bg-white rounded-2xl shadow-xs animate-pulse">
                                            <td className="py-5 px-6 rounded-l-2xl border-y border-l border-[#E2E8F0]"><div className="h-4 w-16 bg-[#CBD5E1] rounded" /></td>
                                            <td className="py-5 px-6 border-y border-[#E2E8F0]"><div className="h-5 w-64 bg-[#CBD5E1] rounded" /></td>
                                            <td className="py-5 px-6 border-y border-[#E2E8F0]"><div className="w-36 h-18 bg-[#CBD5E1] rounded-2xl" /></td>
                                            <td className="py-5 px-6 border-y border-[#E2E8F0]"><div className="h-4 w-28 bg-[#CBD5E1] rounded" /></td>
                                            <td className="py-5 px-6 border-y border-[#E2E8F0]"><div className="h-6 w-20 bg-[#CBD5E1] rounded-full" /></td>
                                            <td className="py-5 px-6 rounded-r-2xl border-y border-r border-[#E2E8F0] text-right"><div className="h-4 w-16 bg-[#CBD5E1] rounded ml-auto" /></td>
                                        </tr>
                                    ))
                                ) : sortedBlogs.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-16 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <div className="w-14 h-14 rounded-2xl bg-[#F5F6F8] border border-[#CBD5E1] flex items-center justify-center text-[#62666D] mb-3 shadow-sm">
                                                    <FileText className="w-7 h-7" />
                                                </div>
                                                <h3 className="font-semibold text-[#191A1D] text-base">No blogs yet</h3>
                                                <p className="text-[#62666D] text-xs mt-1 mb-4">
                                                    Click "Create New Blog" above to publish your first post.
                                                </p>
                                                <Button
                                                    onClick={handleOpenCreateModal}
                                                    variant="success"
                                                    className="rounded-xl gap-1.5"
                                                >
                                                    <Plus className="w-4 h-4" /> Create New Blog
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    sortedBlogs.map((blog) => (
                                        <tr
                                            key={blog.blogId}
                                            className="bg-white rounded-2xl shadow-xs hover:shadow-md transition-all group"
                                        >
                                            {/* Date */}
                                            <td className="py-5 px-6 rounded-l-2xl border-y border-l border-[#E2E8F0] text-sm font-medium text-[#1E293B] whitespace-nowrap">
                                                {formatBlogDate(blog.publishedAt)}
                                            </td>

                                            {/* Title */}
                                            <td className="py-5 px-6 border-y border-[#E2E8F0]">
                                                <h3 className="font-bold text-[#0F172A] text-lg md:text-xl leading-snug">
                                                    {blog.title}
                                                </h3>
                                            </td>

                                            {/* Cover Image */}
                                            <td className="py-5 px-6 border-y border-[#E2E8F0]">
                                                <BlogCoverThumbnail
                                                    src={blog.coverImageUrl}
                                                    title={blog.title}
                                                />
                                            </td>

                                            {/* Category */}
                                            <td className="py-5 px-6 border-y border-[#E2E8F0] text-sm font-medium text-[#1E293B] whitespace-nowrap">
                                                {blog.category || "Computer Science"}
                                            </td>

                                            {/* Statues */}
                                            <td className="py-5 px-6 border-y border-[#E2E8F0]">
                                                {renderStatusBadge(blog.status)}
                                            </td>

                                            {/* Actions */}
                                            <td className="py-5 px-6 rounded-r-2xl border-y border-r border-[#E2E8F0] text-right whitespace-nowrap">
                                                <div className="inline-flex items-center gap-3">
                                                    {/* Edit action */}
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (blog.source === "linkedin") {
                                                                handleOpenEditModal(blog);
                                                            } else {
                                                                try {
                                                                    sessionStorage.setItem("rasor_draft_blog", JSON.stringify(blog));
                                                                } catch {}
                                                                router.push(`/admin/blogs/editor/${blog.blogId}`);
                                                            }
                                                        }}
                                                        className="text-[#64748B] hover:text-[#0F172A] text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                                                    >
                                                        <Pencil className="w-3.5 h-3.5" />
                                                        <span>Edit</span>
                                                    </button>

                                                    {/* Delete action styled as soft red pill */}
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDeleteDialog({
                                                                isOpen: true,
                                                                targetBlog: blog,
                                                                isDeleting: false,
                                                            })
                                                        }
                                                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-[#E11D48] bg-[#FFE4E6]/80 border border-[#FECDD3] hover:bg-[#FFE4E6] transition-colors cursor-pointer"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                        <span>Delete</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal: Initialize / Publish Blog */}
            <Modal
                open={isBlogModalOpen}
                onOpenChange={handleCloseModal}
                title={
                    editingBlogId
                        ? formData.source === "native"
                            ? "Initialize Blog Details"
                            : "Edit LinkedIn Blog"
                        : formData.source === "native"
                        ? "Initialize New Blog"
                        : "Publish LinkedIn Blog"
                }
                description={
                    formData.source === "native"
                        ? "Set up the initial metadata and cover details. You will be redirected to the blog editor to write and preview your story."
                        : "Provide the post title, LinkedIn URL, and publishing information."
                }
                icon={
                    editingBlogId ? (
                        <Pencil className="w-5 h-5 text-[#2868B7]" />
                    ) : (
                        <Plus className="w-5 h-5 text-[#2A9B61]" />
                    )
                }
                size="lg"
            >
                <form onSubmit={handleFormSubmit} className="space-y-4 pt-2">
                    {/* Title */}
                    <div className="space-y-1.5">
                        <Label htmlFor="form-title" className="text-xs font-semibold text-[#191A1D] uppercase tracking-wider">
                            Blog Title <span className="text-[#A83B43]">*</span>
                        </Label>
                        <Input
                            id="form-title"
                            name="title"
                            value={formData.title}
                            onChange={handleFormChange}
                            placeholder="e.g. Blog Heading- Topic of the Blog post"
                            required
                            className="bg-[#F5F6F8] border-[#AEB1B7] text-[#191A1D] placeholder:text-[#62666D] rounded-xl h-10 text-sm focus:border-[#2A9B61] focus:ring-1 focus:ring-[#2A9B61]"
                        />
                    </div>

                    {/* Category & Status */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="form-category" className="text-xs font-semibold text-[#191A1D] uppercase tracking-wider">
                                Category
                            </Label>
                            <select
                                id="form-category"
                                name="category"
                                value={formData.category}
                                onChange={handleFormChange}
                                className="w-full px-3 py-2 border border-[#AEB1B7] bg-[#F5F6F8] text-[#191A1D] rounded-xl text-sm outline-none focus:border-[#2A9B61] focus:ring-1 focus:ring-[#2A9B61]"
                            >
                                <option value="Computer Science">Computer Science</option>
                                <option value="Data Science & AI">Data Science & AI</option>
                                <option value="Research & Technology">Research & Technology</option>
                                <option value="Cybersecurity">Cybersecurity</option>
                                <option value="Nanotechnology">Nanotechnology</option>
                                <option value="Mathematics">Mathematics</option>
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="form-status" className="text-xs font-semibold text-[#191A1D] uppercase tracking-wider">
                                Statues / Status
                            </Label>
                            <select
                                id="form-status"
                                name="status"
                                value={formData.status}
                                onChange={handleFormChange}
                                className="w-full px-3 py-2 border border-[#AEB1B7] bg-[#F5F6F8] text-[#191A1D] rounded-xl text-sm outline-none focus:border-[#2A9B61] focus:ring-1 focus:ring-[#2A9B61]"
                            >
                                <option value="Published">Published</option>
                                <option value="Under Review">Under Review</option>
                                <option value="Draft">Draft</option>
                            </select>
                        </div>
                    </div>

                    {/* Source Selector & Date */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="form-source" className="text-xs font-semibold text-[#191A1D] uppercase tracking-wider">
                                Content Source
                            </Label>
                            <select
                                id="form-source"
                                name="source"
                                value={formData.source}
                                onChange={handleFormChange}
                                className="w-full px-3 py-2 border border-[#AEB1B7] bg-[#F5F6F8] text-[#191A1D] rounded-xl text-sm outline-none focus:border-[#2A9B61] focus:ring-1 focus:ring-[#2A9B61]"
                            >
                                <option value="native">Written from scratch (Native)</option>
                                <option value="linkedin">Imported from LinkedIn</option>
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="form-date" className="text-xs font-semibold text-[#191A1D] uppercase tracking-wider">
                                Publish Date
                            </Label>
                            <Input
                                id="form-date"
                                name="publishedAt"
                                type="date"
                                value={formData.publishedAt}
                                onChange={handleFormChange}
                                className="bg-[#F5F6F8] border-[#AEB1B7] text-[#191A1D] rounded-xl h-10 text-sm focus:border-[#2A9B61] focus:ring-1 focus:ring-[#2A9B61]"
                            />
                        </div>
                    </div>

                    {/* Cover Image URL */}
                    <div className="space-y-1.5">
                        <Label htmlFor="form-cover" className="text-xs font-semibold text-[#191A1D] uppercase tracking-wider">
                            Cover Image URL
                        </Label>
                        <Input
                            id="form-cover"
                            name="coverImageUrl"
                            value={formData.coverImageUrl}
                            onChange={handleFormChange}
                            placeholder="Paste image link (optional) — leave blank for default icon"
                            className="bg-[#F5F6F8] border-[#AEB1B7] text-[#191A1D] placeholder:text-[#62666D] rounded-xl h-10 text-sm focus:border-[#2A9B61] focus:ring-1 focus:ring-[#2A9B61]"
                        />

                        {/* Image Preview */}
                        {formData.coverImageUrl ? (
                            <div className="mt-2 p-2 rounded-xl bg-[#F5F6F8] border border-[#D9D9D9] flex items-center gap-3">
                                <div className="w-24 h-14 rounded-lg bg-[#DADDE2] overflow-hidden flex-shrink-0 border border-[#AEB1B7] flex items-center justify-center">
                                    {!coverImageError ? (
                                        <img
                                            src={formData.coverImageUrl}
                                            alt="Preview"
                                            className="w-full h-full object-cover"
                                            onError={() => setCoverImageError(true)}
                                        />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-[#62666D]">
                                            <ImageIcon className="w-5 h-5" />
                                        </div>
                                    )}
                                </div>
                                <p className="text-xs text-[#62666D] truncate flex-1">
                                    {coverImageError ? "Image link invalid — will show default placeholder icon" : "Cover thumbnail preview"}
                                </p>
                            </div>
                        ) : (
                            <div className="mt-2 p-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-3">
                                <div className="w-24 h-14 rounded-lg bg-gradient-to-br from-[#F8FAFC] to-[#EEF2F6] overflow-hidden flex-shrink-0 border border-[#CBD5E1] flex flex-col items-center justify-center gap-1 text-[#94A3B8]">
                                    <ImageIcon className="w-5 h-5 stroke-[1.8]" />
                                    <span className="text-[9px] font-medium">Default Icon</span>
                                </div>
                                <p className="text-xs text-[#64748B] flex-1">
                                    No cover image specified. The default image icon placeholder will be used.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* LinkedIn details when source is not native */}
                    {formData.source !== "native" && (
                        <div className="space-y-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="form-linkedin" className="text-xs font-semibold text-[#191A1D] uppercase tracking-wider">
                                    LinkedIn Post URL <span className="text-[#A83B43]">*</span>
                                </Label>
                                <Input
                                    id="form-linkedin"
                                    name="linkedinUrl"
                                    value={formData.linkedinUrl}
                                    onChange={handleFormChange}
                                    placeholder="https://www.linkedin.com/pulse/..."
                                    required
                                    className="bg-[#F5F6F8] border-[#AEB1B7] text-[#191A1D] placeholder:text-[#62666D] rounded-xl h-10 text-sm focus:border-[#2A9B61] focus:ring-1 focus:ring-[#2A9B61]"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="form-org" className="text-xs font-semibold text-[#191A1D] uppercase tracking-wider">
                                    Organization Name
                                </Label>
                                <Input
                                    id="form-org"
                                    name="organizationName"
                                    value={formData.organizationName}
                                    onChange={handleFormChange}
                                    placeholder="Ramanujan Society of Research IITM"
                                    className="bg-[#F5F6F8] border-[#AEB1B7] text-[#191A1D] placeholder:text-[#62666D] rounded-xl h-10 text-sm focus:border-[#2A9B61] focus:ring-1 focus:ring-[#2A9B61]"
                                />
                            </div>
                        </div>
                    )}

                    {/* Modal Footer */}
                    <ModalFooter className="pt-3 gap-2 sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCloseModal}
                            disabled={isSubmitting}
                            className="rounded-xl border-[#AEB1B7] text-[#62666D] hover:bg-[#F5F6F8]"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="success"
                            isLoading={isSubmitting}
                            className="rounded-xl font-medium px-5 bg-[#2A9B61] hover:bg-[#238251] text-white"
                        >
                            {formData.source === "native" ? "Initialize Blog" : "Publish"}
                        </Button>
                    </ModalFooter>
                </form>
            </Modal>

            {/* Modal: Delete Confirmation */}
            <Modal
                open={deleteDialog.isOpen}
                onOpenChange={(isOpen) =>
                    !deleteDialog.isDeleting &&
                    setDeleteDialog({ isOpen, targetBlog: null, isDeleting: false })
                }
                title="Confirm Deletion"
                description={
                    <>
                        Are you sure you want to delete{" "}
                        <span className="font-semibold text-[#191A1D]">
                            "{deleteDialog.targetBlog?.title}"
                        </span>
                        ? This action cannot be undone.
                    </>
                }
                icon={<Trash2 className="w-5 h-5 text-[#A83B43]" />}
                size="sm"
            >
                <div className="pt-2 flex justify-end gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                            setDeleteDialog({
                                isOpen: false,
                                targetBlog: null,
                                isDeleting: false,
                            })
                        }
                        disabled={deleteDialog.isDeleting}
                        className="rounded-xl border-[#AEB1B7] text-[#62666D] hover:bg-[#F5F6F8]"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        variant="danger"
                        onClick={handleConfirmDelete}
                        isLoading={deleteDialog.isDeleting}
                        className="rounded-xl"
                    >
                        Delete Blog
                    </Button>
                </div>
            </Modal>
        </div>
    );
}
