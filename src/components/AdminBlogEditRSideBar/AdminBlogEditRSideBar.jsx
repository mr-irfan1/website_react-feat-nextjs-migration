"use client";

import React, { useState, useRef } from "react";
import "./AdminBlogEditRSideBar.css";
import { Label } from "@/components/ui/label";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
    Calendar,
    ChevronDown,
    Check,
    Loader2,
    ChevronsLeft,
    ChevronsRight,
    Edit3,
    Image as ImageIcon,
} from "lucide-react";

const FALLBACK_BANNER = "";

const CATEGORIES = [
    "Computer Science",
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "Data Science & AI",
    "Research & Technology",
];

const STATUS_OPTIONS = [
    {
        label: "Published",
        dotColor: "bg-[#2A9B61]",
        textColor: "text-[#1B7746]",
        triggerClass: "bg-[#EBF7F0] border-[#A3E5C2] text-[#1B7746] hover:bg-[#DDF3E5]",
        activeClass: "bg-[#EBF7F0] text-[#1B7746] font-semibold",
    },
    {
        label: "Draft",
        dotColor: "bg-[#64748B]",
        textColor: "text-[#475569]",
        triggerClass: "bg-[#F1F5F9] border-[#CBD5E1] text-[#475569] hover:bg-[#E2E8F0]",
        activeClass: "bg-[#F1F5F9] text-[#475569] font-semibold",
    },
    {
        label: "Under Review",
        dotColor: "bg-[#D97706]",
        textColor: "text-[#B45309]",
        triggerClass: "bg-[#FEF3C7] border-[#FDE68A] text-[#B45309] hover:bg-[#FDE68A]/60",
        activeClass: "bg-[#FEF3C7] text-[#B45309] font-semibold",
    },
];

export default function AdminBlogEditRSideBar({
    isCollapsed: externalCollapsed,
    onToggleCollapse,
    publishStatus = "Draft",
    setPublishStatus,
    scheduledDate,
    setScheduledDate,
    title,
    setTitle,
    author,
    setAuthor,
    description,
    setDescription,
    category,
    setCategory,
    bannerImage,
    setBannerImage,
    handleSaveOrPublish,
    isSaving,
    defaultBanner = FALLBACK_BANNER,
}) {
    const dateInputRef = useRef(null);
    const [internalCollapsed, setInternalCollapsed] = useState(false);
    const [showImageInput, setShowImageInput] = useState(false);
    const [bannerError, setBannerError] = useState(false);

    React.useEffect(() => {
        setBannerError(false);
    }, [bannerImage]);

    const isCollapsed = externalCollapsed !== undefined ? externalCollapsed : internalCollapsed;

    const handleOpenDatePicker = () => {
        if (dateInputRef.current) {
            try {
                dateInputRef.current.showPicker();
            } catch (err) {
                dateInputRef.current.focus();
            }
        }
    };

    const currentStatus =
        STATUS_OPTIONS.find(
            (s) => s.label.toLowerCase() === (publishStatus || "").toLowerCase()
        ) || STATUS_OPTIONS[1];

    const handleToggle = () => {
        if (onToggleCollapse) {
            onToggleCollapse(!isCollapsed);
        } else {
            setInternalCollapsed((prev) => !prev);
        }
    };

    // Format ISO date to "Oct 24, 2026"
    const formatDateDisplay = (dateStr) => {
        if (!dateStr) return "Oct 24, 2026";
        try {
            const parts = String(dateStr).split("T")[0].split("-");
            if (parts.length === 3) {
                const year = parseInt(parts[0], 10);
                const month = parseInt(parts[1], 10) - 1;
                const day = parseInt(parts[2], 10);
                const d = new Date(year, month, day);
                return d.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                });
            }
            const d = new Date(dateStr);
            if (!isNaN(d.getTime())) {
                return d.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                });
            }
        } catch {
            // fallback
        }
        return dateStr;
    };

    // Collapsed State View: Green tab with '<<' pinned to the right edge (Desktop only)
    if (isCollapsed) {
        return (
            <button
                type="button"
                onClick={handleToggle}
                title="Open Post settings"
                className="hidden lg:flex fixed right-0 top-1/5 z-40 bg-[#43936C] hover:bg-[#347856] text-white pl-2.5 pr-2 py-3.5 rounded-l-lg shadow-lg items-center justify-center cursor-pointer transition-all hover:pl-3.5 group outline-none"
            >
                <ChevronsLeft className="w-5 h-5 text-white stroke-[2.5] group-hover:-translate-x-0.5 transition-transform" />
            </button>
        );
    }

    // Expanded State View
    return (
        <aside className="w-full lg:w-[325px] xl:w-[340px] flex-shrink-0 bg-white border border-[#E2E8F0] rounded-2xl p-2 shadow-xs flex flex-col transition-all duration-300 lg:sticky lg:top-20 self-start z-10 max-h-none lg:max-h-[calc(100vh-5.5rem)] overflow-hidden min-w-0">
            <div className="flex-1 min-h-0 overflow-y-auto admin-custom-scroll p-2 sm:p-3 flex flex-col justify-between space-y-3.5">
                <div className="space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                    <div>
                        <h2 className="font-bold text-[#0F172A] text-sm md:text-base leading-tight">
                            Post settings
                        </h2>
                        <p className="text-[11px] text-[#64748B] mt-0.5 leading-relaxed">
                            Manage publish status and featured assets from one place.
                        </p>
                    </div>

                    {/* Circular Collapse Button with >> (Desktop only) */}
                    <button
                        type="button"
                        onClick={handleToggle}
                        title="Collapse sidebar"
                        className="hidden lg:flex w-7 h-7 rounded-full border border-[#D9D9D9] bg-white hover:bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A] items-center justify-center transition-colors cursor-pointer flex-shrink-0 shadow-2xs outline-none"
                    >
                        <ChevronsRight className="w-3.5 h-3.5" />
                    </button>
                </div>

                {/* 1. Publish Status Card */}
                <div className="bg-[#F8FAFC] border border-[#F1F5F9] rounded-2xl p-3.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0F172A]">
                        Publish status
                    </span>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer outline-none transition-all shadow-2xs ${currentStatus.triggerClass}`}
                            >
                                <span className={`w-2 h-2 rounded-full ${currentStatus.dotColor}`} />
                                <span>{currentStatus.label}</span>
                                <ChevronDown className="w-3.5 h-3.5 opacity-60 ml-0.5" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="end"
                            className="w-[160px] bg-white border border-[#E2E8F0] rounded-xl p-1 shadow-lg text-xs z-50"
                        >
                            {STATUS_OPTIONS.map((opt) => (
                                <DropdownMenuItem
                                    key={opt.label}
                                    onClick={() => setPublishStatus(opt.label)}
                                    className={`px-3 py-2 rounded-lg text-xs flex items-center justify-between cursor-pointer transition-colors ${
                                        currentStatus.label === opt.label
                                            ? opt.activeClass
                                            : "hover:bg-[#F8FAFC] text-[#334155]"
                                    }`}
                                >
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2 h-2 rounded-full ${opt.dotColor}`} />
                                        <span className={opt.textColor}>{opt.label}</span>
                                    </div>
                                    {currentStatus.label === opt.label && (
                                        <Check className={`w-3.5 h-3.5 ${opt.textColor}`} />
                                    )}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                {/* 2. Scheduled Date */}
                <div>
                    <Label className="text-[11px] text-[#64748B] font-medium mb-1 block">
                        Scheduled date
                    </Label>
                    <div className="relative">
                        <button
                            type="button"
                            onClick={handleOpenDatePicker}
                            className="w-full bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-xl h-9 px-3 shadow-2xs text-xs text-[#1E293B] flex items-center justify-between cursor-pointer outline-none transition-colors"
                        >
                            <div className="flex items-center gap-2">
                                <Calendar className="w-3.5 h-3.5 text-[#64748B]" />
                                <span className="font-medium text-[#1E293B]">
                                    {formatDateDisplay(scheduledDate)}
                                </span>
                            </div>
                            <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
                        </button>
                        {/* Hidden native date input triggered by showPicker() */}
                        <input
                            ref={dateInputRef}
                            type="date"
                            value={scheduledDate ? scheduledDate.split("T")[0] : ""}
                            onChange={(e) => setScheduledDate(e.target.value)}
                            className="absolute bottom-0 left-0 w-full h-full opacity-0 pointer-events-none -z-10"
                            tabIndex={-1}
                        />
                    </div>
                </div>

                {/* 3. Blog Metadata Card with vertical scrollbar matching screenshot */}
                <div className="bg-[#F8FAFC] border border-[#F1F5F9] rounded-2xl p-3.5 space-y-2.5">
                    <span className="text-xs font-bold text-[#0F172A] block">
                        Blog
                    </span>

                    <div className="max-h-[165px] overflow-y-auto space-y-2.5 pr-1.5 mr-1 admin-custom-scroll">
                        <div className="space-y-1">
                            <Label className="text-[11px] text-[#64748B] font-medium block">
                                Title
                            </Label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="How to build a modern blog editor"
                                className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-xs text-[#1E293B] h-8 outline-none focus:border-[#2A9B61] shadow-2xs placeholder:text-[#94A3B8]"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label className="text-[11px] text-[#64748B] font-medium block">
                                Author
                            </Label>
                            <input
                                type="text"
                                value={author}
                                onChange={(e) => setAuthor(e.target.value)}
                                placeholder="Blogger"
                                className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-xs text-[#1E293B] h-8 outline-none focus:border-[#2A9B61] shadow-2xs placeholder:text-[#94A3B8]"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label className="text-[11px] text-[#64748B] font-medium block">
                                Description
                            </Label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={2}
                                placeholder="Useful description"
                                className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-xs text-[#1E293B] resize-none outline-none focus:border-[#2A9B61] shadow-2xs placeholder:text-[#94A3B8]"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label className="text-[11px] text-[#64748B] font-medium block">
                                Category
                            </Label>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button
                                        type="button"
                                        className="w-full bg-white border border-[#E2E8F0] rounded-lg h-8 px-2.5 shadow-2xs text-left text-xs text-[#1E293B] flex items-center justify-between hover:bg-[#F8FAFC] transition-colors outline-none cursor-pointer"
                                    >
                                        <span className="font-medium truncate">{category}</span>
                                        <ChevronDown className="w-3.5 h-3.5 text-[#64748B] flex-shrink-0" />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="start"
                                    className="w-[--radix-dropdown-menu-trigger-width] min-w-[200px] bg-white border border-[#E2E8F0] rounded-xl p-1 shadow-lg text-xs z-50"
                                >
                                    {CATEGORIES.map((cat) => (
                                        <DropdownMenuItem
                                            key={cat}
                                            onClick={() => setCategory(cat)}
                                            className={`px-3 py-2 cursor-pointer rounded-lg hover:bg-[#F1F5F9] flex items-center justify-between text-xs transition-colors ${category === cat
                                                ? "font-semibold text-[#2A9B61] bg-[#F0FDF4]"
                                                : "text-[#1E293B]"
                                                }`}
                                        >
                                            <span>{cat}</span>
                                            {category === cat && (
                                                <Check className="w-3.5 h-3.5 text-[#2A9B61]" />
                                            )}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </div>

                {/* 4. Banner Image Card matching screenshot */}
                <div className="bg-[#F8FAFC] border border-[#F1F5F9] rounded-2xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#0F172A] block">
                            Banner Image
                        </span>
                        <button
                            type="button"
                            onClick={() => setShowImageInput((prev) => !prev)}
                            className="text-[11px] text-[#64748B] hover:text-[#0F172A] font-medium flex items-center gap-1 cursor-pointer"
                            title="Edit banner link"
                        >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit link</span>
                        </button>
                    </div>

                    <div
                        onClick={() => setShowImageInput((prev) => !prev)}
                        className="w-full h-28 rounded-2xl overflow-hidden bg-white border border-[#E2E8F0] shadow-2xs cursor-pointer group relative flex items-center justify-center"
                    >
                        {bannerImage && !bannerError ? (
                            <img
                                src={bannerImage}
                                alt="Banner Preview"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                onError={() => setBannerError(true)}
                            />
                        ) : (
                            <div className="w-full h-full bg-gradient-to-br from-[#F8FAFC] to-[#EEF2F6] flex flex-col items-center justify-center gap-1.5 text-[#94A3B8] group-hover:text-[#64748B] transition-colors select-none">
                                <ImageIcon className="w-6 h-6 stroke-[1.8]" />
                                <span className="text-xs font-medium">
                                    {bannerError ? "Invalid image link" : "No cover image"}
                                </span>
                                <span className="text-[10px] text-[#94A3B8]/80 font-normal">
                                    Click to set image URL
                                </span>
                            </div>
                        )}
                    </div>

                    {showImageInput && (
                        <input
                            type="text"
                            value={bannerImage}
                            onChange={(e) => setBannerImage(e.target.value)}
                            placeholder="Paste image link (URL)..."
                            className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 text-xs text-[#1E293B] h-8 outline-none focus:border-[#2A9B61] shadow-2xs placeholder:text-[#94A3B8] transition-all"
                            autoFocus
                        />
                    )}
                </div>
            </div>

            {/* 5. Publish Action Button */}
            <button
                type="button"
                onClick={handleSaveOrPublish}
                disabled={isSaving}
                className="w-full bg-[#38141B] hover:bg-[#2A0E13] text-white py-2.5 rounded-xl font-medium text-xs tracking-wide transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 outline-none"
            >
                {isSaving ? (
                    <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Saving...
                    </>
                ) : (
                    "Publish"
                )}
            </button>
            </div>
        </aside>
    );
}
