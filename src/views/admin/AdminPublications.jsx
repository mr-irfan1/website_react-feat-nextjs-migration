"use client";

import React, { useEffect, useState, useMemo } from "react";
import { toast } from "sonner";
import api from "@/lib/api";
import {
    createPublicationAction,
    updatePublicationAction,
    deletePublicationAction,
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
import { Button, StatCard, Modal, ModalFooter } from "@/components/AdminUI";
import {
    FileText,
    ExternalLink,
    Trash2,
    Pencil,
    Search,
    X,
    Calendar,
    Link2,
    Image as ImageIcon,
    Loader2,
    Plus,
    ChevronDown,
    BookOpen,
    FileCheck,
    Cloud,
    Globe,
    AlertCircle,
    ArrowUpDown,
    Check,
} from "lucide-react";

const INITIAL_PUBLICATION_FORM_STATE = {
    title: "",
    authors: "",
    description: "",
    fileUrl: "",
    coverImageUrl: "",
};

/**
 * @param {{ initialPublications?: any[] | null }} props
 */
const AdminPublications = ({ initialPublications = null }) => {
    const [publicationList, setPublicationList] = useState(initialPublications || []);
    const [isLoadingPublications, setIsLoadingPublications] = useState(!initialPublications);
    const [publicationFormData, setPublicationFormData] = useState(INITIAL_PUBLICATION_FORM_STATE);
    const [isSubmittingForm, setIsSubmittingForm] = useState(false);
    const [editingPublicationId, setEditingPublicationId] = useState(null);
    const [isPublicationModalOpen, setIsPublicationModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [sortOrder, setSortOrder] = useState("newest"); // "newest" | "oldest" | "az"
    const [hasCoverImageError, setHasCoverImageError] = useState(false);
    const [deleteConfirmationDialog, setDeleteConfirmationDialog] = useState({
        isOpen: false,
        targetPublication: null,
        isDeleting: false,
    });

    const fetchPublications = async () => {
        try {
            const apiResponse = await api.get("/publications");
            setPublicationList(apiResponse.data || []);
        } catch (error) {
            toast.error("Failed to load publications.");
        } finally {
            setIsLoadingPublications(false);
        }
    };

    useEffect(() => {
        if (!initialPublications) {
            fetchPublications();
        }
    }, [initialPublications]);

    const handleFormFieldChange = (changeEvent) => {
        const { name, value } = changeEvent.target;
        if (name === "coverImageUrl") {
            setHasCoverImageError(false);
        }
        setPublicationFormData((previousFormData) => ({
            ...previousFormData,
            [name]: value,
        }));
    };

    const handleOpenCreatePublicationModal = () => {
        setEditingPublicationId(null);
        setPublicationFormData(INITIAL_PUBLICATION_FORM_STATE);
        setHasCoverImageError(false);
        setIsPublicationModalOpen(true);
    };

    const handleOpenEditPublicationModal = (publicationToEdit) => {
        setEditingPublicationId(publicationToEdit.publicationId);
        setPublicationFormData({
            title: publicationToEdit.title || "",
            authors: publicationToEdit.authors || "",
            description: publicationToEdit.description || "",
            fileUrl: publicationToEdit.fileUrl || "",
            coverImageUrl: publicationToEdit.coverImageUrl || "",
        });
        setHasCoverImageError(false);
        setIsPublicationModalOpen(true);
    };

    const handleClosePublicationModal = () => {
        if (!isSubmittingForm) {
            setIsPublicationModalOpen(false);
            setEditingPublicationId(null);
            setPublicationFormData(INITIAL_PUBLICATION_FORM_STATE);
            setHasCoverImageError(false);
        }
    };

    const handleOpenDeleteConfirmationDialog = (publication) => {
        setDeleteConfirmationDialog({
            isOpen: true,
            targetPublication: publication,
            isDeleting: false,
        });
    };

    const handlePublicationFormSubmit = async (formSubmitEvent) => {
        formSubmitEvent.preventDefault();
        if (!publicationFormData.title.trim() || !publicationFormData.fileUrl.trim()) {
            toast.error("Title and file link are required.");
            return;
        }

        setIsSubmittingForm(true);
        try {
            if (editingPublicationId) {
                const actionRes = await updatePublicationAction(editingPublicationId, publicationFormData);
                if (!actionRes.success) {
                    throw new Error(actionRes.message);
                }
                toast.success("Publication updated successfully.");
                setPublicationList((previousPublications) =>
                    previousPublications.map((existingPublication) =>
                        existingPublication.publicationId === editingPublicationId
                            ? { ...existingPublication, ...actionRes.data }
                            : existingPublication
                    )
                );
                handleClosePublicationModal();
            } else {
                const actionRes = await createPublicationAction(publicationFormData);
                if (!actionRes.success) {
                    throw new Error(actionRes.message);
                }
                toast.success("Publication published successfully.");
                setPublicationList((previousPublications) => [actionRes.data, ...previousPublications]);
                handleClosePublicationModal();
            }
        } catch (error) {
            toast.error(
                error?.message ||
                `Failed to ${editingPublicationId ? "update" : "upload"} publication.`
            );
        } finally {
            setIsSubmittingForm(false);
        }
    };

    const handleConfirmDeletePublication = async () => {
        if (!deleteConfirmationDialog.targetPublication) return;
        setDeleteConfirmationDialog((previousDialogState) => ({
            ...previousDialogState,
            isDeleting: true,
        }));

        try {
            const publicationIdToDelete = deleteConfirmationDialog.targetPublication.publicationId;
            const actionRes = await deletePublicationAction(publicationIdToDelete);
            if (!actionRes.success) {
                throw new Error(actionRes.message);
            }
            setPublicationList((previousPublications) =>
                previousPublications.filter(
                    (existingPublication) => existingPublication.publicationId !== publicationIdToDelete
                )
            );
            if (editingPublicationId === publicationIdToDelete) {
                handleClosePublicationModal();
            }
            toast.success("Publication deleted successfully.");
            setDeleteConfirmationDialog({
                isOpen: false,
                targetPublication: null,
                isDeleting: false,
            });
        } catch (error) {
            toast.error(error?.message || "Failed to delete publication.");
            setDeleteConfirmationDialog((previousDialogState) => ({
                ...previousDialogState,
                isDeleting: false,
            }));
        }
    };

    const detectDocumentType = (documentUrl) => {
        if (!documentUrl) return "Document";
        const normalizedUrl = documentUrl.toLowerCase();
        if (normalizedUrl.includes(".pdf")) return "PDF Document";
        if (normalizedUrl.includes("drive.google.com")) return "Google Drive";
        if (normalizedUrl.includes("doi.org")) return "DOI Indexed";
        if (normalizedUrl.includes("arxiv.org")) return "arXiv Preprint";
        if (normalizedUrl.includes("github.com")) return "GitHub";
        return "Research Article";
    };

    const formatPublicationDate = (dateString) => {
        if (!dateString) return "—";
        const parsedDate = new Date(dateString);
        if (isNaN(parsedDate.getTime())) return "—";
        const day = String(parsedDate.getDate()).padStart(2, "0");
        const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
        const year = String(parsedDate.getFullYear()).slice(-2);
        return `${day}/${month}/${year}`;
    };

    // Metrics for the top stat cards
    const publicationMetrics = useMemo(() => {
        const total = publicationList.length;
        const pdfCount = publicationList.filter((publication) =>
            publication.fileUrl?.toLowerCase().includes(".pdf")
        ).length;
        const driveCount = publicationList.filter((publication) =>
            publication.fileUrl?.toLowerCase().includes("drive.google.com")
        ).length;
        const otherCount = total - (pdfCount + driveCount);
        return { total, pdfCount, driveCount, otherCount };
    }, [publicationList]);

    // Filter & Sort
    const filteredAndSortedPublications = useMemo(() => {
        let matchingPublications = [...publicationList];
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            matchingPublications = matchingPublications.filter(
                (publication) =>
                    publication.title?.toLowerCase().includes(query) ||
                    publication.authors?.toLowerCase().includes(query) ||
                    publication.description?.toLowerCase().includes(query) ||
                    publication.fileUrl?.toLowerCase().includes(query)
            );
        }

        if (sortOrder === "newest") {
            matchingPublications.sort(
                (firstPublication, secondPublication) =>
                    new Date(secondPublication.publishedAt || 0) - new Date(firstPublication.publishedAt || 0)
            );
        } else if (sortOrder === "oldest") {
            matchingPublications.sort(
                (firstPublication, secondPublication) =>
                    new Date(firstPublication.publishedAt || 0) - new Date(secondPublication.publishedAt || 0)
            );
        } else if (sortOrder === "az") {
            matchingPublications.sort((firstPublication, secondPublication) =>
                (firstPublication.title || "").localeCompare(secondPublication.title || "")
            );
        }
        return matchingPublications;
    }, [publicationList, searchQuery, sortOrder]);

    return (
        <div className="min-h-screen bg-[#F5F6F8] text-[#191A1D] flex flex-col font-sans flex-1">
            {/* Top Bar with Title, "Create New Publication" button, Sort, and Profile Pill */}
            <AdminTitlebar
                title="Publications"
                actions={
                    <div className="flex items-center gap-1.5 sm:gap-2.5">
                        <Button
                            type="button"
                            onClick={handleOpenCreatePublicationModal}
                            variant="success"
                            className="rounded-xl text-xs sm:text-sm font-medium gap-1 sm:gap-1.5 p-2 sm:px-4 sm:py-2 whitespace-nowrap shadow-xs"
                            title="Create New Publication"
                        >
                            <Plus className="w-4 h-4" />
                            <span className="hidden sm:inline">Create New Publication</span>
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
                                        className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm cursor-pointer transition-colors ${sortOrder === "newest"
                                            ? "bg-[#2A9B61]/[0.0941] text-[#2A9B61] font-semibold"
                                            : "hover:bg-[#F5F6F8] text-[#191A1D]"
                                            }`}
                                    >
                                        <span>Newest First</span>
                                        {sortOrder === "newest" && <Check className="w-4 h-4 text-[#2A9B61]" />}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() => setSortOrder("oldest")}
                                        className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm cursor-pointer transition-colors ${sortOrder === "oldest"
                                            ? "bg-[#2A9B61]/[0.0941] text-[#2A9B61] font-semibold"
                                            : "hover:bg-[#F5F6F8] text-[#191A1D]"
                                            }`}
                                    >
                                        <span>Oldest First</span>
                                        {sortOrder === "oldest" && <Check className="w-4 h-4 text-[#2A9B61]" />}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() => setSortOrder("az")}
                                        className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm cursor-pointer transition-colors ${sortOrder === "az"
                                            ? "bg-[#2A9B61]/[0.0941] text-[#2A9B61] font-semibold"
                                            : "hover:bg-[#F5F6F8] text-[#191A1D]"
                                            }`}
                                    >
                                        <span>Alphabetical (A - Z)</span>
                                        {sortOrder === "az" && <Check className="w-4 h-4 text-[#2A9B61]" />}
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                }
            />

            {/* Main Content Area */}
            <div className="p-3.5 sm:p-6 md:p-8 max-w-[1600px] w-full mx-auto space-y-3.5 sm:space-y-6 flex-1 min-w-0">
                <p className="text-[#475569] text-xs sm:text-sm md:text-base font-normal">
                    Publish, organize, and manage research papers, articles, and external document links.
                </p>
                {/* Top Metrics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
                    <StatCard
                        label="Total Publications"
                        value={publicationMetrics.total}
                        icon={BookOpen}
                        customIconStyle="bg-[#2868B7]/[0.0941] text-[#2868B7] border-0"
                    />
                </div>

                {/* Table Card / Container */}
                <div className="bg-[#FFFFFF] border border-[#D9D9D9] rounded-2xl p-3.5 sm:p-6 shadow-sm min-w-0">
                    {/* Search & Results counter */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-4 sm:pb-5 border-b border-[#D9D9D9]">
                        <div className="flex items-center gap-2 max-w-md w-full">
                            <div className="relative flex-1">
                                <Search className="w-4 h-4 text-[#62666D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <Input
                                    value={searchQuery}
                                    onChange={(changeEvent) => setSearchQuery(changeEvent.target.value)}
                                    placeholder="Search by paper title, description, or link..."
                                    className="bg-[#F5F6F8] border-[#AEB1B7] pl-10 pr-9 text-xs sm:text-sm text-[#191A1D] placeholder:text-[#62666D] rounded-xl h-9 sm:h-10 focus-visible:ring-1 focus-visible:ring-[#2A9B61]"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery("")}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#62666D] hover:text-[#191A1D]"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>

                            {/* Sort Dropdown (Mobile visible) */}
                            <div className="sm:hidden shrink-0">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button
                                            type="button"
                                            className="flex items-center gap-1 bg-[#F5F6F8] hover:bg-white border border-[#AEB1B7] text-[#191A1D] text-xs font-medium rounded-xl px-2.5 h-9 shadow-xs cursor-pointer whitespace-nowrap"
                                        >
                                            <ArrowUpDown className="w-3.5 h-3.5 text-[#62666D]" />
                                            <span>
                                                {sortOrder === "newest" && "Newest"}
                                                {sortOrder === "oldest" && "Oldest"}
                                                {sortOrder === "az" && "A - Z"}
                                            </span>
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="end"
                                        className="bg-[#FFFFFF] border border-[#D9D9D9] rounded-xl shadow-xl p-1.5 min-w-[170px] text-[#191A1D] z-50"
                                    >
                                        <DropdownMenuItem
                                            onClick={() => setSortOrder("newest")}
                                            className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm cursor-pointer transition-colors ${sortOrder === "newest"
                                                ? "bg-[#2A9B61]/[0.0941] text-[#2A9B61] font-semibold"
                                                : "hover:bg-[#F5F6F8] text-[#191A1D]"
                                                }`}
                                        >
                                            <span>Newest First</span>
                                            {sortOrder === "newest" && <Check className="w-4 h-4 text-[#2A9B61]" />}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() => setSortOrder("oldest")}
                                            className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm cursor-pointer transition-colors ${sortOrder === "oldest"
                                                ? "bg-[#2A9B61]/[0.0941] text-[#2A9B61] font-semibold"
                                                : "hover:bg-[#F5F6F8] text-[#191A1D]"
                                                }`}
                                        >
                                            <span>Oldest First</span>
                                            {sortOrder === "oldest" && <Check className="w-4 h-4 text-[#2A9B61]" />}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() => setSortOrder("az")}
                                            className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm cursor-pointer transition-colors ${sortOrder === "az"
                                                ? "bg-[#2A9B61]/[0.0941] text-[#2A9B61] font-semibold"
                                                : "hover:bg-[#F5F6F8] text-[#191A1D]"
                                                }`}
                                        >
                                            <span>Alphabetical (A - Z)</span>
                                            {sortOrder === "az" && <Check className="w-4 h-4 text-[#2A9B61]" />}
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>

                        <span className="text-xs font-medium text-[#62666D] self-start sm:self-center">
                            Showing {filteredAndSortedPublications.length} of {publicationList.length} publications
                        </span>
                    </div>

                    {/* Mobile View: Card List (md:hidden) */}
                    <div className="md:hidden flex flex-col gap-3 pt-3">
                        {isLoadingPublications ? (
                            [1, 2, 3].map((skeletonIndex) => (
                                <div key={skeletonIndex} className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] animate-pulse space-y-2">
                                    <div className="h-4 w-20 bg-[#CBD5E1] rounded" />
                                    <div className="h-5 w-48 bg-[#CBD5E1] rounded" />
                                    <div className="h-3 w-36 bg-[#CBD5E1] rounded" />
                                </div>
                            ))
                        ) : filteredAndSortedPublications.length === 0 ? (
                            <div className="py-12 text-center flex flex-col items-center justify-center">
                                <div className="w-12 h-12 rounded-xl bg-[#F5F6F8] border border-[#D9D9D9] flex items-center justify-center text-[#62666D] mx-auto mb-3">
                                    <FileText className="w-6 h-6" />
                                </div>
                                <h3 className="font-semibold text-[#191A1D] text-sm">
                                    {searchQuery ? "No matching publications" : "No publications yet"}
                                </h3>
                                <p className="text-[#62666D] text-xs mt-1 mb-4">
                                    {searchQuery ? "Clear search query to see all items." : "Click below to add a publication."}
                                </p>
                                {searchQuery ? (
                                    <Button variant="outline" size="sm" onClick={() => setSearchQuery("")} className="rounded-xl mx-auto">
                                        Clear search
                                    </Button>
                                ) : (
                                    <Button size="sm" onClick={handleOpenCreatePublicationModal} variant="success" className="rounded-xl gap-1 mx-auto">
                                        <Plus className="w-4 h-4" /> Create Publication
                                    </Button>
                                )}
                            </div>
                        ) : (
                            filteredAndSortedPublications.map((publication) => {
                                const documentTypeBadgeLabel = detectDocumentType(publication.fileUrl);
                                return (
                                    <div key={publication.publicationId} className="p-4 rounded-xl border border-[#E2E8F0] bg-white shadow-2xs flex flex-col gap-2.5">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                    <span className="text-[11px] text-[#62666D] font-medium">
                                                        {formatPublicationDate(publication.publishedAt)}
                                                    </span>
                                                    <span className="text-slate-300">•</span>
                                                    <span className="text-[11px] font-semibold text-[#2868B7] bg-blue-50 px-2 py-0.5 rounded-md">
                                                        {documentTypeBadgeLabel}
                                                    </span>
                                                </div>
                                                <h3 className="font-bold text-[#0F172A] text-sm leading-snug line-clamp-2">
                                                    {publication.title}
                                                </h3>
                                                {publication.authors && (
                                                    <p className="text-[11px] font-medium text-[#475569] line-clamp-1 mt-0.5">
                                                        By {publication.authors}
                                                    </p>
                                                )}
                                                {publication.description && (
                                                    <p className="text-xs text-[#62666D] line-clamp-2 mt-1">
                                                        {publication.description}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 mt-1">
                                            {publication.fileUrl ? (
                                                <a
                                                    href={publication.fileUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2868B7] hover:underline"
                                                >
                                                    <ExternalLink className="w-3.5 h-3.5" /> View File
                                                </a>
                                            ) : <span />}

                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenEditPublicationModal(publication)}
                                                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer flex items-center gap-1"
                                                >
                                                    <Pencil className="w-3 h-3" /> Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenDeleteConfirmationDialog(publication)}
                                                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer flex items-center gap-1"
                                                >
                                                    <Trash2 className="w-3 h-3" /> Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Desktop Table View (hidden md:block) */}
                    <div className="hidden md:block overflow-x-auto -mx-3 sm:mx-0 px-3 sm:px-0">
                        <table className="w-full text-left border-collapse min-w-[720px]">
                            <thead>
                                <tr className="text-[#62666D] text-xs font-normal border-b border-[#D9D9D9]">
                                    <th className="py-4 px-3 w-28 font-normal">Date</th>
                                    <th className="py-4 px-3 min-w-[260px] font-normal">Title</th>
                                    <th className="py-4 px-3 w-44 font-normal">Author(s)</th>
                                    <th className="py-4 px-3 w-36 font-normal">Cover</th>
                                    <th className="py-4 px-3 w-40 font-normal">Category</th>
                                    <th className="py-4 px-3 w-32 font-normal">Status</th>
                                    <th className="py-4 px-3 w-32 text-right font-normal">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoadingPublications ? (
                                    /* Skeleton Rows */
                                    [1, 2, 3, 4].map((skeletonIndex) => (
                                        <tr key={skeletonIndex} className="border-b border-[#D9D9D9] animate-pulse">
                                            <td className="py-4 px-3"><div className="h-4 w-16 bg-[#DADDE2] rounded" /></td>
                                            <td className="py-4 px-3"><div className="h-4 w-64 bg-[#DADDE2] rounded mb-2" /><div className="h-3 w-40 bg-[#F5F6F8] rounded" /></td>
                                            <td className="py-4 px-3"><div className="h-4 w-28 bg-[#DADDE2] rounded" /></td>
                                            <td className="py-4 px-3"><div className="w-24 h-14 bg-[#DADDE2] rounded-xl" /></td>
                                            <td className="py-4 px-3"><div className="h-4 w-24 bg-[#DADDE2] rounded" /></td>
                                            <td className="py-4 px-3"><div className="h-5 w-20 bg-[#DADDE2] rounded-full" /></td>
                                            <td className="py-4 px-3 text-right"><div className="h-4 w-16 bg-[#DADDE2] rounded ml-auto" /></td>
                                        </tr>
                                    ))
                                ) : filteredAndSortedPublications.length === 0 ? (
                                    /* Empty State */
                                    <tr>
                                        <td colSpan={7} className="py-14 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <div className="w-14 h-14 rounded-2xl bg-[#F5F6F8] border border-[#D9D9D9] flex items-center justify-center text-[#62666D] mb-3 shadow-sm">
                                                    <FileText className="w-7 h-7" />
                                                </div>
                                                <h3 className="font-semibold text-[#191A1D] text-base">
                                                    {searchQuery ? "No matching publications found" : "No publications yet"}
                                                </h3>
                                                <p className="text-[#62666D] text-xs mt-1 mb-4 max-w-sm">
                                                    {searchQuery
                                                        ? `No articles matched "${searchQuery}". Clear the search query to see all items.`
                                                        : "Click 'Create New Publication' at the top to publish your first research article."}
                                                </p>
                                                {searchQuery ? (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setSearchQuery("")}
                                                        className="rounded-xl border-[#AEB1B7] text-[#191A1D] hover:bg-[#F5F6F8]"
                                                    >
                                                        Clear search
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        size="sm"
                                                        onClick={handleOpenCreatePublicationModal}
                                                        className="bg-[#2A9B61] hover:bg-[#2A9B61]/90 text-white rounded-xl gap-1.5"
                                                    >
                                                        <Plus className="w-4 h-4" /> Create New Publication
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    /* Publication Rows */
                                    filteredAndSortedPublications.map((publication) => {
                                        const documentTypeBadgeLabel = detectDocumentType(publication.fileUrl);

                                        return (
                                            <tr
                                                key={publication.publicationId}
                                                className="border-b border-[#D9D9D9] hover:bg-[#F5F6F8] transition-colors group"
                                            >
                                                {/* Date */}
                                                <td className="py-4 px-3 text-sm text-[#62666D] align-middle whitespace-nowrap">
                                                    {formatPublicationDate(publication.publishedAt)}
                                                </td>

                                                {/* Title */}
                                                <td className="py-4 px-3 align-middle">
                                                    <div className="flex flex-col">
                                                        <a
                                                            href={publication.fileUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="font-medium text-[#191A1D] text-base leading-snug hover:text-[#2868B7] transition-colors line-clamp-1 inline-flex items-center gap-1.5"
                                                        >
                                                            {publication.title}
                                                            <ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover:opacity-60 transition-opacity" />
                                                        </a>
                                                        {publication.description && (
                                                            <p className="text-xs text-[#62666D] line-clamp-1 mt-0.5">
                                                                {publication.description}
                                                            </p>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Author(s) */}
                                                <td className="py-4 px-3 align-middle text-sm text-[#191A1D]">
                                                    <span className="line-clamp-1">
                                                        {publication.authors || <span className="text-[#62666D]">—</span>}
                                                    </span>
                                                </td>

                                                {/* Cover Image Thumbnail */}
                                                <td className="py-4 px-3 align-middle">
                                                    <div className="w-24 h-14 rounded-xl overflow-hidden bg-[#F5F6F8] border border-[#D9D9D9] shadow-sm flex items-center justify-center flex-shrink-0">
                                                        {publication.coverImageUrl ? (
                                                            <img
                                                                src={publication.coverImageUrl}
                                                                alt={publication.title}
                                                                className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-200"
                                                                onError={(imageErrorEvent) => {
                                                                    imageErrorEvent.currentTarget.style.display = "none";
                                                                }}
                                                            />
                                                        ) : (
                                                            <div className="flex flex-col items-center text-[#AEB1B7]">
                                                                <FileText className="w-5 h-5" />
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Category / Type */}
                                                <td className="py-4 px-3 text-sm text-[#62666D] align-middle">
                                                    {documentTypeBadgeLabel}
                                                </td>

                                                {/* Status Badge with 9.41% opacity */}
                                                <td className="py-4 px-3 align-middle">
                                                    <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-[#2A9B61]/[0.0941] text-[#2A9B61]">
                                                        Published
                                                    </span>
                                                </td>

                                                {/* Actions */}
                                                <td className="py-4 px-3 text-right align-middle whitespace-nowrap">
                                                    <div className="inline-flex items-center gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleOpenEditPublicationModal(publication)}
                                                            className="text-[#62666D] hover:text-[#2868B7] text-sm font-medium inline-flex items-center gap-1 transition-colors"
                                                        >
                                                            <Pencil className="w-3.5 h-3.5" />
                                                            Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleOpenDeleteConfirmationDialog(publication)}
                                                            className="text-[#A83B43] hover:text-[#A83B43]/80 text-sm font-medium inline-flex items-center gap-1 transition-colors"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal: Create / Edit Publication */}
            <Modal
                open={isPublicationModalOpen}
                onOpenChange={handleClosePublicationModal}
                title={editingPublicationId ? "Edit Publication" : "Create New Publication"}
                description={
                    editingPublicationId
                        ? "Update publication title, links, and cover details."
                        : "Fill in the publication metadata, paper link, and optional cover."
                }
                icon={
                    editingPublicationId ? (
                        <Pencil className="w-5 h-5 text-[#2868B7]" />
                    ) : (
                        <Plus className="w-5 h-5 text-[#2A9B61]" />
                    )
                }
                size="lg"
            >
                <form onSubmit={handlePublicationFormSubmit} className="space-y-4 pt-2">
                    {/* Title */}
                    <div className="space-y-1.5">
                        <Label htmlFor="form-title" className="text-xs font-semibold text-[#191A1D] uppercase tracking-wider">
                            Publication Title <span className="text-[#A83B43]">*</span>
                        </Label>
                        <Input
                            id="form-title"
                            name="title"
                            value={publicationFormData.title ?? ""}
                            onChange={handleFormFieldChange}
                            placeholder="e.g. Autonomous Navigation Framework for Planetary Rovers"
                            required
                            className="bg-[#F5F6F8] border-[#AEB1B7] text-[#191A1D] placeholder:text-[#62666D] rounded-xl h-10 text-sm focus:border-[#2A9B61] focus:ring-1 focus:ring-[#2A9B61]"
                        />
                    </div>
                    {/* Author */}
                    <div className="space-y-1.5">
                        <Label htmlFor="form-authors" className="text-xs font-semibold text-[#191A1D] uppercase tracking-wider">
                            Author(s)
                        </Label>
                        <Input
                            id="form-authors"
                            name="authors"
                            value={publicationFormData.authors ?? ""}
                            onChange={handleFormFieldChange}
                            placeholder="e.g. Monkey D luffy, John Smith"
                            className="bg-[#F5F6F8] border-[#AEB1B7] text-[#191A1D] placeholder:text-[#62666D] rounded-xl h-10 text-sm focus:border-[#2A9B61] focus:ring-1 focus:ring-[#2A9B61]"
                        />
                    </div>

                    {/* Description */}
                    <div className="space-y-1.5">
                        <Label htmlFor="form-desc" className="text-xs font-semibold text-[#191A1D] uppercase tracking-wider">
                            Abstract / Description
                        </Label>
                        <textarea
                            id="form-desc"
                            name="description"
                            value={publicationFormData.description ?? ""}
                            onChange={handleFormFieldChange}
                            rows={3}
                            placeholder="Summary or key findings of the research paper..."
                            className="w-full bg-[#F5F6F8] border border-[#AEB1B7] rounded-xl px-3 py-2 text-sm text-[#191A1D] placeholder:text-[#62666D] focus:outline-none focus:border-[#2A9B61] focus:ring-1 focus:ring-[#2A9B61] transition-all resize-y"
                        />
                    </div>

                    {/* File URL */}
                    <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                            <Label htmlFor="form-fileUrl" className="text-xs font-semibold text-[#191A1D] uppercase tracking-wider">
                                File Link (PDF / Drive / DOI) <span className="text-[#A83B43]">*</span>
                            </Label>
                            {publicationFormData.fileUrl && (
                                <a
                                    href={publicationFormData.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-[#2868B7] hover:underline inline-flex items-center gap-1"
                                >
                                    Test Link <ExternalLink className="w-3 h-3" />
                                </a>
                            )}
                        </div>
                        <Input
                            id="form-fileUrl"
                            name="fileUrl"
                            value={publicationFormData.fileUrl ?? ""}
                            onChange={handleFormFieldChange}
                            placeholder="https://... (Direct PDF)"
                            required
                            className="bg-[#F5F6F8] border-[#AEB1B7] text-[#191A1D] placeholder:text-[#62666D] rounded-xl h-10 text-sm focus:border-[#2A9B61] focus:ring-1 focus:ring-[#2A9B61]"
                        />
                    </div>

                    {/* Cover Image URL */}
                    <div className="space-y-1.5">
                        <Label htmlFor="form-cover" className="text-xs font-semibold text-[#191A1D] uppercase tracking-wider">
                            Cover Image URL <span className="text-[#62666D] font-normal lowercase">(optional)</span>
                        </Label>
                        <Input
                            id="form-cover"
                            name="coverImageUrl"
                            value={publicationFormData.coverImageUrl ?? ""}
                            onChange={handleFormFieldChange}
                            placeholder="https://... (Direct image link)"
                            className="bg-[#F5F6F8] border-[#AEB1B7] text-[#191A1D] placeholder:text-[#62666D] rounded-xl h-10 text-sm focus:border-[#2A9B61] focus:ring-1 focus:ring-[#2A9B61]"
                        />

                        {/* Cover Preview */}
                        {publicationFormData.coverImageUrl && (
                            <div className="mt-2 p-2 rounded-xl bg-[#F5F6F8] border border-[#D9D9D9] flex items-center gap-3">
                                <div className="w-20 h-12 rounded-lg bg-[#DADDE2] overflow-hidden flex-shrink-0 border border-[#AEB1B7] flex items-center justify-center">
                                    {!hasCoverImageError ? (
                                        <img
                                            src={publicationFormData.coverImageUrl}
                                            alt="Preview"
                                            className="w-full h-full object-cover"
                                            onError={() => setHasCoverImageError(true)}
                                        />
                                    ) : (
                                        <AlertCircle className="w-5 h-5 text-[#C67B22]" />
                                    )}
                                </div>
                                <p className="text-xs text-[#62666D] truncate flex-1">
                                    {hasCoverImageError ? "Image failed to load — please verify URL" : "Cover thumbnail preview"}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Modal Footer */}
                    <ModalFooter className="pt-3 gap-2 sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClosePublicationModal}
                            disabled={isSubmittingForm}
                            className="rounded-xl border-[#AEB1B7] text-[#62666D] hover:bg-[#F5F6F8]"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="success"
                            isLoading={isSubmittingForm}
                            className="rounded-xl font-medium px-5"
                        >
                            {editingPublicationId ? "Save Changes" : "Publish Publication"}
                        </Button>
                    </ModalFooter>
                </form>
            </Modal>

            {/* Modal: Delete Confirmation */}
            <Modal
                open={deleteConfirmationDialog.isOpen}
                onOpenChange={(isOpen) =>
                    !deleteConfirmationDialog.isDeleting &&
                    setDeleteConfirmationDialog({ isOpen, targetPublication: null, isDeleting: false })
                }
                title="Confirm Deletion"
                description={
                    <>
                        Are you sure you want to delete{" "}
                        <span className="font-semibold text-[#191A1D]">
                            "{deleteConfirmationDialog.targetPublication?.title}"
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
                            setDeleteConfirmationDialog({
                                isOpen: false,
                                targetPublication: null,
                                isDeleting: false,
                            })
                        }
                        disabled={deleteConfirmationDialog.isDeleting}
                        className="rounded-xl border-[#AEB1B7] text-[#62666D] hover:bg-[#F5F6F8]"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        variant="danger"
                        onClick={handleConfirmDeletePublication}
                        isLoading={deleteConfirmationDialog.isDeleting}
                        className="rounded-xl"
                    >
                        Delete Publication
                    </Button>
                </div>
            </Modal>
        </div>
    );
};

export default AdminPublications;



