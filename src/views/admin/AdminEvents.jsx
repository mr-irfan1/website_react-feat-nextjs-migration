"use client";

import React, { useEffect, useState, useMemo } from "react";
import { toast } from "sonner";
import api from "@/lib/api";
import {
    createEventAction,
    updateEventAction,
    deleteEventAction,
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
import {
    Calendar,
    StatCard,
    Button,
    Modal,
    ModalHeader,
    ModalTitle,
    ModalFooter,
} from "@/components/AdminUI";
import {
    Calendar as CalendarIcon,
    BarChart3,
    History,
    Hourglass,
    Plus,
    ChevronLeft,
    ChevronRight,
    MoreVertical,
    Pencil,
    Trash2,
    Eye,
    ExternalLink,
    Clock,
    Users,
    Video,
    MapPin,
    AlertCircle,
    Search,
    ArrowUpDown,
} from "lucide-react";


const INITIAL_EVENT_FORM_STATE = {
    title: "",
    category: "Webinar",
    format: "Virtual",
    host: "",
    status: "In Review",
    startTime: "",
    endTime: "",
    description: "",
    link: "",
    imageUrl: "",
    isActive: true,
};

const ITEMS_PER_QUEUE_PAGE = 5;

// Parse database timestamp (e.g. "2026-09-27 08:16:00" or "2026-09-27T08:16:00.000Z") as UTC
const parseUtcDate = (utcDateTimeString) => {
    if (!utcDateTimeString) return null;
    let normalized = String(utcDateTimeString).trim().replace(" ", "T");
    if (!normalized.endsWith("Z") && !normalized.includes("+") && !normalized.includes("-", 10)) {
        normalized += "Z";
    }
    const parsedDate = new Date(normalized);
    return isNaN(parsedDate.getTime()) ? null : parsedDate;
};

// Convert local datetime-local input string ("2026-09-27T18:30") to 
// UTC ISO string ("2026-09-27T13:00:00.000Z") for database
const convertLocalToUtcIsoString = (localDateTimeString) => {
    if (!localDateTimeString) return null;
    const parsedDate = new Date(localDateTimeString);
    return isNaN(parsedDate.getTime()) ? null : parsedDate.toISOString();
};

// Convert UTC ISO string from database ("2026-09-27 08:16:00" / "2026-09-27T08:16:00.000Z") to 
// local datetime-local format ("2026-09-27T13:46") for form inputs
const convertUtcToLocalInputFormat = (utcDateTimeString) => {
    const parsedDate = parseUtcDate(utcDateTimeString);
    if (!parsedDate) return "";
    const localTime = new Date(parsedDate.getTime() - parsedDate.getTimezoneOffset() * 60000);
    return localTime.toISOString().slice(0, 16);
};

// Convert UTC date to local date key ("YYYY-MM-DD") for matching calendar cells
const getLocalDateKey = (utcDateTimeString) => {
    const parsedDate = parseUtcDate(utcDateTimeString);
    if (!parsedDate) return null;
    const localTime = new Date(parsedDate.getTime() - parsedDate.getTimezoneOffset() * 60000);
    return localTime.toISOString().split("T")[0];
};

const normalizeEventItem = (rawEvent) => {
    let parsedMetadata = {};
    try {
        if (rawEvent.subtitle && rawEvent.subtitle.startsWith("{")) {
            parsedMetadata = JSON.parse(rawEvent.subtitle);
        }
    }
    catch (parseError) {
        // ignore malformed subtitle JSON
    }

    return {
        ...rawEvent,
        category: parsedMetadata.category || rawEvent.subtitle || "Webinar",
        format: parsedMetadata.format || "Virtual",
        host: parsedMetadata.host || "Admin Team",
        status: parsedMetadata.status || (rawEvent.isActive ? "Published" : "In Review"),
        calendarDate: rawEvent.startTime ? getLocalDateKey(rawEvent.startTime) : null,
    };
};

/**
 * @param {{ initialEvents?: any[] | null }} props
 */
export default function AdminEvents({ initialEvents = null }) {
    // Core Event Data State
    const [eventList, setEventList] = useState(() =>
        initialEvents && Array.isArray(initialEvents)
            ? initialEvents.map(normalizeEventItem)
            : []
    );
    const [isLoadingEvents, setIsLoadingEvents] = useState(!initialEvents);

    // Queue Pagination State
    const [currentQueuePageNumber, setCurrentQueuePageNumber] = useState(1);

    // Modal & Form State
    const [isEventModalOpen, setIsEventModalOpen] = useState(false);
    const [editingEventId, setEditingEventId] = useState(null);
    const [eventFormData, setEventFormData] = useState(INITIAL_EVENT_FORM_STATE);
    const [isSubmittingEventForm, setIsSubmittingEventForm] = useState(false);

    // Event Preview Modal State
    const [previewEventDetails, setPreviewEventDetails] = useState(null);

    // Delete Confirmation Dialog State
    const [deleteConfirmationDialog, setDeleteConfirmationDialog] = useState({
        isOpen: false,
        targetEvent: null,
        isDeleting: false,
    });

    // Event Records (History) State
    const [isEventRecordsOpen, setIsEventRecordsOpen] = useState(false);
    const [recordsSearchQuery, setRecordsSearchQuery] = useState("");
    const [recordsSortOrder, setRecordsSortOrder] = useState("pastToPresent"); // "pastToPresent" | "presentToPast"

    // Fetch Events from Backend API
    const fetchEvents = async () => {
        try {
            const apiResponse = await api.get("/events");
            if (apiResponse.data && Array.isArray(apiResponse.data) && apiResponse.data.length > 0) {
                const normalizedEvents = apiResponse.data.map(normalizeEventItem);
                setEventList(normalizedEvents);
            }
        }
        catch (apiError) {
            // Keep default mockup data if fetch fails
            console.error("Error fetching events:", apiError);
        }
        finally {
            setIsLoadingEvents(false);
        }
    };

    useEffect(() => {
        if (!initialEvents) {
            fetchEvents();
        }
    }, [initialEvents]);

    // Metric Calculations for Header Cards
    const eventMetrics = useMemo(() => {
        const currentDate = new Date();
        const upcomingCount =
            eventList.filter((eventItem) => {
                const eventEndDate = parseUtcDate(eventItem.endTime || eventItem.startTime);
                return eventEndDate ? eventEndDate > currentDate : false;
            }).length || 0;
        const totalRegistrations = eventList.totalRegistration || "--";
        const pastEventsCount =
            eventList.filter((eventItem) => {
                const eventEndDate = parseUtcDate(eventItem.endTime || eventItem.startTime);
                return eventEndDate ? eventEndDate < currentDate : false;
            }).length || 0;
        const pendingApprovalsCount =
            eventList.filter((eventItem) => eventItem.status === "In Review").length || 0;

        return {
            upcomingCount,
            totalRegistrations,
            pastEventsCount,
            pendingApprovalsCount,
        };
    }, [eventList]);

    // Filter events for the Upcoming Events Queue (endTime > current date/time)
    const queuedEvents = useMemo(() => {
        const currentDate = new Date();
        return eventList.filter((eventItem) => {
            const eventEndDate = parseUtcDate(eventItem.endTime || eventItem.startTime);
            return eventEndDate ? eventEndDate > currentDate : false;
        }).sort((a, b) => {
            const dateA = parseUtcDate(a.startTime) || new Date(0);
            const dateB = parseUtcDate(b.startTime) || new Date(0);
            return dateA - dateB;
        });
    }, [eventList]);

    // All Event Records sorted Past to Present (or toggled)
    const eventRecordsList = useMemo(() => {
        let list = [...eventList];

        if (recordsSearchQuery.trim()) {
            const query = recordsSearchQuery.toLowerCase();
            list = list.filter((item) =>
                (item.title || "").toLowerCase().includes(query) ||
                (item.host || "").toLowerCase().includes(query) ||
                (item.category || "").toLowerCase().includes(query)
            );
        }

        list.sort((a, b) => {
            const dateA = parseUtcDate(a.startTime)?.getTime() || 0;
            const dateB = parseUtcDate(b.startTime)?.getTime() || 0;
            return recordsSortOrder === "pastToPresent" ? dateA - dateB : dateB - dateA;
        });

        return list;
    }, [eventList, recordsSearchQuery, recordsSortOrder]);

    // Queue Pagination Calculations
    const totalQueuePageCount = Math.ceil(queuedEvents.length / ITEMS_PER_QUEUE_PAGE) || 1;
    const displayedQueueEvents = useMemo(() => {
        const startIndex = (currentQueuePageNumber - 1) * ITEMS_PER_QUEUE_PAGE;
        return queuedEvents.slice(startIndex, startIndex + ITEMS_PER_QUEUE_PAGE);
    }, [queuedEvents, currentQueuePageNumber]);

    // Modal Form Open Handlers
    const handleOpenCreateEventModal = (prefilledEventDate = "") => {
        setEditingEventId(null);
        setEventFormData({
            ...INITIAL_EVENT_FORM_STATE,
            startTime: prefilledEventDate ? `${prefilledEventDate}T18:00` : convertUtcToLocalInputFormat(new Date()),
            endTime: prefilledEventDate ? `${prefilledEventDate}T19:30` : "",
        });
        setIsEventModalOpen(true);
    };

    const handleOpenEditEventModal = (eventToEdit) => {
        setEditingEventId(eventToEdit.eventId);
        setEventFormData({
            title: eventToEdit.title || "",
            category: eventToEdit.category || "Webinar",
            format: eventToEdit.format || "Virtual",
            host: eventToEdit.host || "Ana Lewis",
            status: eventToEdit.status || "Published",
            startTime: convertUtcToLocalInputFormat(eventToEdit.startTime),
            endTime: convertUtcToLocalInputFormat(eventToEdit.endTime),
            description: eventToEdit.description || "",
            link: eventToEdit.link || "",
            imageUrl: eventToEdit.imageUrl || "",
            isActive: eventToEdit.isActive ?? true,
        });
        setIsEventModalOpen(true);
    };

    // Form Field Change Handler
    const handleEventFormFieldChange = (changeEvent) => {
        const { name, value, type, checked } = changeEvent.target;
        setEventFormData((previousFormData) => ({
            ...previousFormData,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    // Form Submit Handler
    const handleEventFormSubmit = async (submitEvent) => {
        submitEvent.preventDefault();
        if (!eventFormData.title.trim()) {
            toast.error("Event title is required.");
            return;
        }

        setIsSubmittingEventForm(true);
        const serializedMetadata = JSON.stringify({
            category: eventFormData.category,
            format: eventFormData.format,
            host: eventFormData.host,
            status: eventFormData.status,
        });

        const eventPayload = {
            title: eventFormData.title,
            subtitle: serializedMetadata,
            description: eventFormData.description,
            imageUrl: eventFormData.imageUrl,
            link: eventFormData.link,
            startTime: convertLocalToUtcIsoString(eventFormData.startTime),
            endTime: convertLocalToUtcIsoString(eventFormData.endTime),
            isActive: eventFormData.isActive,
        };

        try {
            if (editingEventId && !String(editingEventId).startsWith("mock-")) {
                const actionRes = await updateEventAction(editingEventId, eventPayload);
                if (!actionRes.success) {
                    throw new Error(actionRes.message);
                }
                toast.success("Event updated successfully.");
            } else if (editingEventId && String(editingEventId).startsWith("mock-")) {
                // Update in local state for mock items
                setEventList((previousEventList) =>
                    previousEventList.map((existingEvent) =>
                        existingEvent.eventId === editingEventId
                            ? {
                                ...existingEvent,
                                ...eventFormData,
                                calendarDate: eventFormData.startTime ? eventFormData.startTime.split("T")[0] :
                                    existingEvent.calendarDate,
                            }
                            : existingEvent
                    )
                );
                toast.success("Event updated.");
            } else {
                // Create new event
                try {
                    const actionRes = await createEventAction(eventPayload);
                    if (!actionRes.success) {
                        throw new Error(actionRes.message);
                    }
                    toast.success("Event created successfully.");
                } catch (postError) {
                    // Fallback to local state if backend route fails
                    const fallbackNewEvent = {
                        eventId: `local-${Date.now()}`,
                        ...eventFormData,
                        calendarDate: eventFormData.startTime ? eventFormData.startTime.split("T")[0] : null,
                    };
                    setEventList((previousEventList) => [fallbackNewEvent, ...previousEventList]);
                    toast.success("Event added.");
                }
            }
            setIsEventModalOpen(false);
            fetchEvents();
        } catch (submitError) {
            toast.error(submitError?.message || "Failed to save event.");
        } finally {
            setIsSubmittingEventForm(false);
        }
    };

    // Delete Event Handlers
    const handleConfirmDeleteEvent = async () => {
        if (!deleteConfirmationDialog.targetEvent) return;
        setDeleteConfirmationDialog((prev) => ({ ...prev, isDeleting: true }));

        const targetEventId = deleteConfirmationDialog.targetEvent.eventId;
        try {
            if (!String(targetEventId).startsWith("mock-") && !String(targetEventId).startsWith("local-")) {
                const actionRes = await deleteEventAction(targetEventId);
                if (!actionRes.success) {
                    throw new Error(actionRes.message);
                }
            }
            setEventList((previousEventList) =>
                previousEventList.filter((eventItem) => eventItem.eventId !== targetEventId)
            );
            toast.success("Event removed.");
        } catch (deleteError) {
            // Also filter locally if backend request fails
            setEventList((previousEventList) =>
                previousEventList.filter((eventItem) => eventItem.eventId !== targetEventId)
            );
            toast.success("Event deleted.");
        } finally {
            setDeleteConfirmationDialog({ isOpen: false, targetEvent: null, isDeleting: false });
        }
    };

    // Date & Time Formatter
    const formatEventDateTime = (dateTimeString) => {
        if (!dateTimeString) return "TBD";
        const parsedDate = parseUtcDate(dateTimeString);
        if (!parsedDate) return dateTimeString;
        return parsedDate.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        });
    };

    // Color Badge Class by Event Category
    const getCategoryBadgeStyle = (eventCategory = "") => {
        const normalizedCategory = eventCategory.toLowerCase();
        if (normalizedCategory.includes("research") || normalizedCategory.includes("brief")) {
            return "bg-[#D97706] text-white hover:bg-[#B45309]"; // Amber / Orange badge
        }
        if (normalizedCategory.includes("spotlight")) {
            return "bg-[#4338CA] text-white hover:bg-[#3730A3]"; // Indigo badge
        }
        return "bg-[#B91C1C] text-white hover:bg-[#991B1B]"; // Crimson red Webinar badge
    };

    // Status Pill Component
    const getStatusBadgeComponent = (publicationStatus = "Published") => {
        switch (publicationStatus) {
            case "Published":
                return (
                    <span className="bg-[#B91C1C] text-white text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                        Published
                    </span>
                );
            case "In Review":
                return (
                    <span className="text-[#D97706] bg-[#FEF3C7] border border-[#FDE68A] text-[11px] font-medium 
                    px-2.5 py-0.5 rounded-full">
                        In Review
                    </span>
                );
            case "Scheduled":
                return (
                    <span className="text-[#E11D48] bg-[#FFE4E6] border border-[#FECDD3] text-[11px] font-medium 
                    px-2.5 py-0.5 rounded-full">
                        Scheduled
                    </span>
                );
            default:
                return (
                    <span className="text-slate-600 bg-slate-100 text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                        {publicationStatus}
                    </span>
                );
        }
    };

    return (
        <div className="min-h-screen bg-[#F5F6F8] text-[#191A1D] flex flex-col font-sans flex-1">
            {/* Top Admin Titlebar with Profile and Actions */}
            <AdminTitlebar
                title="Events"
                actions={
                    <div className="flex items-center gap-1.5 sm:gap-2.5">
                        <Button
                            type="button"
                            onClick={() => setIsEventRecordsOpen(true)}
                            variant="outline"
                            className="bg-white border-[#CBD5E1] text-[#191A1D] hover:bg-[#F1F5F9] rounded-xl text-xs sm:text-sm font-medium gap-1 sm:gap-1.5 p-2 sm:px-3.5 sm:py-2 whitespace-nowrap"
                            title="Event Records"
                        >
                            <History className="w-4 h-4" />
                            <span className="hidden sm:inline">Event Records</span>
                        </Button>
                        <Button
                            type="button"
                            onClick={() => handleOpenCreateEventModal()}
                            variant="primary"
                            className="rounded-xl text-xs sm:text-sm font-medium gap-1 sm:gap-1.5 p-2 sm:px-3.5 sm:py-2 whitespace-nowrap"
                            title="Create Event"
                        >
                            <Plus className="w-4 h-4" />
                            <span className="hidden sm:inline">Create Event</span>
                        </Button>
                    </div>
                }
            />

            {/* Main Content Area */}
            <div className="p-3.5 sm:p-6 md:p-8 max-w-[1680px] w-full mx-auto space-y-3.5 sm:space-y-6 flex-1 min-w-0">
                {/* Header Subtitle */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                    <p className="text-[#475569] text-xs sm:text-sm md:text-base font-normal">
                        Manage community roundtables, teams, webinars, and editorial calendar.
                    </p>
                </div>

                {/* 4 Stat Metric Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
                    <StatCard
                        label="Upcoming Events"
                        value={eventMetrics.upcomingCount}
                        icon={CalendarIcon}
                        variant="rose"
                    />
                    <StatCard
                        label="Total Registrations"
                        value={eventMetrics.totalRegistrations}
                        icon={BarChart3}
                        variant="sky"
                    />
                    <StatCard
                        label="Past Events"
                        value={eventMetrics.pastEventsCount}
                        icon={History}
                        variant="emerald"
                    />
                    <StatCard
                        label="Pending Approvals"
                        value={eventMetrics.pendingApprovalsCount}
                        icon={Hourglass}
                        variant="amber"
                    />
                </div>

                {/* Main 2-Column Section: Monthly Calendar + Upcoming Events Queue */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-6 items-stretch min-w-0">
                    {/* Left Column: Monthly Calendar (75% / 8 cols) */}
                    <Calendar
                        eventList={eventList}
                        onSelectDate={(dateKey) => handleOpenCreateEventModal(dateKey)}
                        onSelectEvent={(eventItem) => setPreviewEventDetails(eventItem)}
                        getCategoryBadgeStyle={getCategoryBadgeStyle}
                        className="lg:col-span-8 xl:col-span-8 min-w-0"
                    />

                    {/* Right Column: Upcoming Events Queue (25% / 4 cols) */}
                    <div className="lg:col-span-4 xl:col-span-4 bg-white border border-[#D9D9D9] rounded-2xl p-4 sm:p-6 shadow-xs flex flex-col justify-between min-w-0">
                        <div>
                            {/* Queue Header */}
                            <h2 className="text-base font-bold text-[#0F172A] pb-3 border-b border-[#F1F5F9]">
                                Upcoming Events Queue
                            </h2>

                            {/* Queue Events List */}
                            <div className="divide-y divide-[#F1F5F9]">
                                {displayedQueueEvents.length > 0 ? (
                                    displayedQueueEvents.map((queueEventItem) => (
                                    <div
                                        key={queueEventItem.eventId}
                                        className="py-3.5 flex flex-col gap-1.5 group transition-colors"
                                    >
                                        {/* Title */}
                                        <div
                                            onClick={() => setPreviewEventDetails(queueEventItem)}
                                            className="text-sm font-semibold text-[#1E293B] group-hover:text-[#1D68DC] 
                                            transition-colors cursor-pointer truncate"
                                        >
                                            {queueEventItem.title}
                                        </div>

                                        {/* Date and Time */}
                                        <div className="text-xs text-[#94A3B8]">
                                            {formatEventDateTime(queueEventItem.startTime)}
                                        </div>

                                        {/* Host, Format, Status and Action */}
                                        <div className="flex items-center justify-between gap-2 pt-0.5">
                                            {/* Host + Format */}
                                            <div className="flex items-center gap-2">
                                                {/* Host Avatar */}
                                                <div className="w-5 h-5 rounded-full bg-[#8B5E52] text-white flex items-center 
                                                justify-center text-[10px] font-medium shrink-0">
                                                    {(queueEventItem.host || "A").charAt(0)}
                                                </div>
                                                <span className="text-xs text-[#475569] font-medium">
                                                    {queueEventItem.host || "Ana Lewis"}</span>
                                                <span
                                                    className={`text-xs font-medium flex items-center gap-0.5 
                                                        ${queueEventItem.format === "In-Person"
                                                            ? "text-[#2563EB]"
                                                            : "text-[#16A34A]"
                                                        }`}
                                                >
                                                    • {queueEventItem.format || "Virtual"}
                                                </span>
                                            </div>

                                            {/* Status Badge + More Menu */}
                                            <div className="flex items-center gap-2">
                                                {getStatusBadgeComponent(queueEventItem.status)}

                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <button
                                                            type="button"
                                                            className="p-1 rounded-md text-slate-400 hover:text-slate-700
                                                             hover:bg-slate-100 transition-colors cursor-pointer"
                                                        >
                                                            <MoreVertical className="w-3.5 h-3.5" />
                                                        </button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent
                                                        align="end"
                                                        onCloseAutoFocus={(autoFocusEvent) =>
                                                            autoFocusEvent.preventDefault()}
                                                        className="bg-white border border-[#D9D9D9] shadow-lg rounded-xl
                                                            p-1.5 z-50 text-xs"
                                                    >
                                                        <DropdownMenuItem
                                                            onSelect={() => {
                                                                setTimeout(() => {
                                                                    setPreviewEventDetails(queueEventItem);
                                                                }, 0);
                                                            }}
                                                            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg 
                                                            hover:bg-slate-100 cursor-pointer text-slate-700"
                                                        >
                                                            <Eye className="w-3.5 h-3.5 text-slate-500" />
                                                            View Details
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onSelect={() => {
                                                                setTimeout(() => {
                                                                    handleOpenEditEventModal(queueEventItem);
                                                                }, 0);
                                                            }}
                                                            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg 
                                                            hover:bg-slate-100 cursor-pointer text-slate-700"
                                                        >
                                                            <Pencil className="w-3.5 h-3.5 text-slate-500" />
                                                            Edit Event
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onSelect={() => {
                                                                setTimeout(() => {
                                                                    setDeleteConfirmationDialog({
                                                                        isOpen: true,
                                                                        targetEvent: queueEventItem,
                                                                        isDeleting: false,
                                                                    });
                                                                }, 0);
                                                            }}
                                                            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg 
                                                            hover:bg-rose-50 text-rose-600 cursor-pointer font-medium"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                            Delete Event
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="py-8 text-center text-xs text-[#94A3B8]">
                                    No upcoming events in queue.
                                </div>
                            )}
                            </div>
                        </div>

                        {/* Queue Footer */}
                        <div className="flex items-center justify-between pt-4 mt-3 border-t border-[#F1F5F9] 
                        text-xs text-[#94A3B8]">
                            <span>
                                {queuedEvents.length > 0 ? (
                                    <>
                                        {(currentQueuePageNumber - 1) * ITEMS_PER_QUEUE_PAGE + 1}-
                                        {Math.min(currentQueuePageNumber * ITEMS_PER_QUEUE_PAGE, queuedEvents.length)} of {queuedEvents.length} events
                                    </>
                                ) : (
                                    "0 events"
                                )}
                            </span>
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setCurrentQueuePageNumber((currentPage) => Math.max(currentPage - 1, 1))}
                                    disabled={currentQueuePageNumber === 1}
                                    className="px-1.5 py-0.5 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 
                                    disabled:opacity-30 cursor-pointer"
                                >
                                    &lt;
                                </button>
                                {Array.from({ length: totalQueuePageCount }, (_, pageIndex) => (
                                    <button
                                        key={pageIndex + 1}
                                        type="button"
                                        onClick={() => setCurrentQueuePageNumber(pageIndex + 1)}
                                        className={`px-1.5 py-0.5 rounded font-medium cursor-pointer 
                                            ${currentQueuePageNumber === pageIndex + 1
                                                ? "text-slate-800 bg-slate-100"
                                                : "text-slate-400 hover:text-slate-600"
                                            }`}
                                    >
                                        {pageIndex + 1}
                                    </button>
                                ))}
                                <button
                                    type="button"
                                    onClick={() =>
                                        setCurrentQueuePageNumber((currentPage) =>
                                            Math.min(currentPage + 1, totalQueuePageCount)
                                        )
                                    }
                                    disabled={currentQueuePageNumber >= totalQueuePageCount}
                                    className="px-1.5 py-0.5 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 
                                    disabled:opacity-30 cursor-pointer"
                                >
                                    &gt;
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Create / Edit Event Modal */}
            <Modal
                open={isEventModalOpen}
                onOpenChange={setIsEventModalOpen}
                title={editingEventId ? "Edit Event" : "Create New Event"}
                description="Fill in the event details for community calendar and editorial scheduling."
                size="lg"
            >

                <form onSubmit={handleEventFormSubmit} className="space-y-4 pt-2">
                    <div className="space-y-1.5">
                        <Label htmlFor="title" className="text-xs font-semibold text-slate-700">
                            Event Title *
                        </Label>
                        <Input
                            id="title"
                            name="title"
                            value={eventFormData.title}
                            onChange={handleEventFormFieldChange}
                            placeholder="e.g. Monthly Member Spotlight"
                            required
                            className="border-[#CBD5E1] bg-white rounded-xl text-sm"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="category" className="text-xs font-semibold text-slate-700">
                                Category
                            </Label>
                            <select
                                id="category"
                                name="category"
                                value={eventFormData.category}
                                onChange={handleEventFormFieldChange}
                                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-xl text-sm bg-white 
                                    text-slate-800 outline-none focus:ring-2 focus:ring-[#1D68DC]/20"
                            >
                                <option value="Webinar">Webinar</option>
                                <option value="Research Brief">Research Brief</option>
                                <option value="Member Spotlight">Member Spotlight</option>
                                <option value="Roundtable">Roundtable</option>
                                <option value="Town Hall">Town Hall</option>
                                <option value="Editorial">Editorial</option>
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="format" className="text-xs font-semibold text-slate-700">
                                Event Format
                            </Label>
                            <select
                                id="format"
                                name="format"
                                value={eventFormData.format}
                                onChange={handleEventFormFieldChange}
                                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-xl text-sm bg-white 
                                    text-slate-800 outline-none focus:ring-2 focus:ring-[#1D68DC]/20"
                            >
                                <option value="Virtual">Virtual</option>
                                <option value="In-Person">In-Person</option>
                                <option value="Hybrid">Hybrid</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="host" className="text-xs font-semibold text-slate-700">
                                Host / Speaker Name
                            </Label>
                            <Input
                                id="host"
                                name="host"
                                value={eventFormData.host}
                                onChange={handleEventFormFieldChange}
                                placeholder="e.g. levi ackerman"
                                className="border-[#CBD5E1] bg-white rounded-xl text-sm"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="status" className="text-xs font-semibold text-slate-700">
                                Publication Status
                            </Label>
                            <select
                                id="status"
                                name="status"
                                value={eventFormData.status}
                                onChange={handleEventFormFieldChange}
                                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-xl text-sm bg-white 
                                    text-slate-800 outline-none focus:ring-2 focus:ring-[#1D68DC]/20"
                            >
                                <option value="Published">Published</option>
                                <option value="Scheduled">Scheduled</option>
                                <option value="In Review">In Review</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="startTime" className="text-xs font-semibold text-slate-700">
                                Start Time
                            </Label>
                            <Input
                                id="startTime"
                                name="startTime"
                                type="datetime-local"
                                value={eventFormData.startTime}
                                onChange={handleEventFormFieldChange}
                                className="w-full max-w-[215px] border-[#CBD5E1] bg-white rounded-xl text-sm 
                                            cursor-pointer 
                                            [&::-webkit-calendar-picker-indicator]:cursor-pointer 
                                            [&::-webkit-calendar-picker-indicator]:opacity-60 
                                            hover:[&::-webkit-calendar-picker-indicator]:opacity-100"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="endTime" className="text-xs font-semibold text-slate-700">
                                End Time
                            </Label>
                            <Input
                                id="endTime"
                                name="endTime"
                                type="datetime-local"
                                value={eventFormData.endTime}
                                onChange={handleEventFormFieldChange}
                                className="w-full max-w-[215px] border-[#CBD5E1] bg-white rounded-xl text-sm 
                                            cursor-pointer 
                                            [&::-webkit-calendar-picker-indicator]:cursor-pointer 
                                            [&::-webkit-calendar-picker-indicator]:opacity-60 
                                            hover:[&::-webkit-calendar-picker-indicator]:opacity-100"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="link" className="text-xs font-semibold text-slate-700">
                            Registration / Meeting Link
                        </Label>
                        <Input
                            id="link"
                            name="link"
                            value={eventFormData.link}
                            onChange={handleEventFormFieldChange}
                            placeholder="https://meet.google.com/... or https://docs.google.com/forms/... "
                            className="border-[#CBD5E1] bg-white rounded-xl text-sm"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="description" className="text-xs font-semibold text-slate-700">
                            Description
                        </Label>
                        <textarea
                            id="description"
                            name="description"
                            rows={2}
                            value={eventFormData.description}
                            onChange={handleEventFormFieldChange}
                            placeholder="Details about this event..."
                            className="w-full px-3 py-2 border border-[#CBD5E1] rounded-xl text-sm bg-white 
                                text-slate-800 outline-none focus:ring-2 focus:ring-[#1D68DC]/20"
                        />
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer pt-1">
                        <input
                            type="checkbox"
                            name="isActive"
                            checked={eventFormData.isActive}
                            onChange={handleEventFormFieldChange}
                            className="rounded text-[#1D68DC] focus:ring-[#1D68DC]"
                        />
                        <span className="text-xs font-medium text-slate-700">
                            Active & visible to community members
                        </span>
                    </label>

                    <ModalFooter className="pt-3 gap-2 border-t border-[#F1F5F9]">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsEventModalOpen(false)}
                            className="rounded-xl border-[#CBD5E1] text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            isLoading={isSubmittingEventForm}
                            className="rounded-xl font-medium px-5 cursor-pointer"
                        >
                            {editingEventId ? "Save Changes" : "Create Event"}
                        </Button>
                    </ModalFooter>
                </form>
            </Modal>

            {/* Event Details Preview Modal */}
            <Modal
                open={!!previewEventDetails}
                onOpenChange={(isOpen) => !isOpen && setPreviewEventDetails(null)}
                size="md"
            >
                {previewEventDetails && (
                    <>
                        <ModalHeader>
                            <div className="flex items-center gap-2 pb-1">
                                <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full 
                                    ${getCategoryBadgeStyle(previewEventDetails.category)}`}>
                                    {previewEventDetails.category}
                                </span>
                                {getStatusBadgeComponent(previewEventDetails.status)}
                            </div>
                            <ModalTitle className="text-lg font-bold text-[#0F172A] leading-snug">
                                {previewEventDetails.title}
                            </ModalTitle>
                        </ModalHeader>

                        <div className="space-y-3 pt-2 text-sm text-slate-600">
                            <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-slate-400" />
                                <span>{formatEventDateTime(previewEventDetails.startTime)}</span>
                            </div>

                            <div className="flex items-center gap-2">
                                <Users className="w-4 h-4 text-slate-400" />
                                <span>
                                    Host: <strong>{previewEventDetails.host || "Ana Lewis"}</strong>
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                {previewEventDetails.format === "In-Person" ? (
                                    <MapPin className="w-4 h-4 text-blue-500" />
                                ) : (
                                    <Video className="w-4 h-4 text-emerald-500" />
                                )}
                                <span>{previewEventDetails.format || "Virtual"} Event</span>
                            </div>

                            {previewEventDetails.description && (
                                <p className="bg-slate-50 border border-slate-100 p-3 rounded-xl text-xs 
                                text-slate-700 leading-relaxed">
                                    {previewEventDetails.description}
                                </p>
                            )}

                            {previewEventDetails.link && (
                                <a
                                    href={previewEventDetails.link}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 text-xs text-[#1D68DC] hover:underline 
                                    font-medium pt-1">
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    Join / Register Link
                                </a>
                            )}
                        </div>

                        <ModalFooter className="pt-4 border-t border-[#F1F5F9] gap-2">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    const eventToEdit = previewEventDetails;
                                    setPreviewEventDetails(null);
                                    setTimeout(() => {
                                        handleOpenEditEventModal(eventToEdit);
                                    }, 0);
                                }}
                                className="rounded-xl border-[#CBD5E1] text-slate-700 hover:bg-slate-50 text-xs 
                                cursor-pointer"
                            >
                                <Pencil className="w-3.5 h-3.5 mr-1" />
                                Edit
                            </Button>
                            <Button
                                onClick={() => setPreviewEventDetails(null)}
                                className="bg-[#1D68DC] hover:bg-[#1855B5] text-white rounded-xl text-xs font-medium 
                                px-4 cursor-pointer"
                            >
                                Close
                            </Button>
                        </ModalFooter>
                    </>
                )}
            </Modal>

            {/* Event Records Modal (All events from Past to Present) */}
            <Modal
                open={isEventRecordsOpen}
                onOpenChange={setIsEventRecordsOpen}
                title="Event Records"
                description="Chronological record of all events from past to present."
                icon={History}
                size="2xl"
                className="max-w-5xl"
            >
                <div className="space-y-4 pt-2">
                    {/* Filter and Sort Toolbar */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                        <div className="relative flex-1 w-full">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <Input
                                value={recordsSearchQuery}
                                onChange={(e) => setRecordsSearchQuery(e.target.value)}
                                placeholder="Search records by title, host, or category..."
                                className="pl-9 bg-white border-[#CBD5E1] rounded-xl text-xs sm:text-sm h-9"
                            />
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                            <span className="text-xs text-slate-500 font-medium">Sort:</span>
                            <button
                                type="button"
                                onClick={() =>
                                    setRecordsSortOrder((prev) =>
                                        prev === "pastToPresent" ? "presentToPast" : "pastToPresent"
                                    )
                                }
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#CBD5E1] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer shadow-2xs"
                            >
                                <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
                                <span>
                                    {recordsSortOrder === "pastToPresent"
                                        ? "Past to Present"
                                        : "Present to Past"}
                                </span>
                            </button>
                            <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg font-semibold border border-slate-200">
                                {eventRecordsList.length} events
                            </span>
                        </div>
                    </div>

                    {/* Records Table */}
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white shadow-2xs">
                        <div className="max-h-[55vh] overflow-y-auto overflow-x-auto admin-custom-scroll">
                            <table className="w-full text-left text-xs border-collapse min-w-[520px]">
                                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] sticky top-0 z-10 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
                                    <tr>
                                        <th className="py-2.5 px-3.5">Event</th>
                                        <th className="py-2.5 px-3.5">Date & Time</th>
                                        <th className="py-2.5 px-3.5">Host & Format</th>
                                        <th className="py-2.5 px-3.5">Status</th>
                                        <th className="py-2.5 px-3.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#F1F5F9] text-slate-700">
                                    {eventRecordsList.length > 0 ? (
                                        eventRecordsList.map((record) => (
                                            <tr key={record.eventId} className="hover:bg-slate-50/80 transition-colors">
                                                <td className="py-3 px-3.5">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                                                            {record.imageUrl ? (
                                                                <img
                                                                    src={record.imageUrl}
                                                                    alt={record.title}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold text-xs">
                                                                    {record.title?.charAt(0) || "E"}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div
                                                                onClick={() => {
                                                                    setIsEventRecordsOpen(false);
                                                                    setPreviewEventDetails(record);
                                                                }}
                                                                className="font-semibold text-slate-800 hover:text-blue-600 cursor-pointer truncate max-w-[220px]"
                                                                title={record.title}
                                                            >
                                                                {record.title}
                                                            </div>
                                                            <span className="text-[11px] text-slate-400 font-normal">
                                                                {record.category || "Event"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="py-3 px-3.5 whitespace-nowrap">
                                                    <div className="text-slate-800 font-medium">
                                                        {formatEventDateTime(record.startTime)}
                                                    </div>
                                                    {record.endTime && (
                                                        <div className="text-[11px] text-slate-400">
                                                            to {formatEventDateTime(record.endTime)}
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="py-3 px-3.5 whitespace-nowrap">
                                                    <div className="font-medium text-slate-700">
                                                        {record.host || "Admin Team"}
                                                    </div>
                                                    <div className="text-[11px] text-slate-400">
                                                        {record.format || "Virtual"}
                                                    </div>
                                                </td>

                                                <td className="py-3 px-3.5 whitespace-nowrap">
                                                    {getStatusBadgeComponent(record.status)}
                                                </td>

                                                <td className="py-3 px-3.5 text-right whitespace-nowrap">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setIsEventRecordsOpen(false);
                                                                setPreviewEventDetails(record);
                                                            }}
                                                            title="View details"
                                                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                                                        >
                                                            <Eye className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setIsEventRecordsOpen(false);
                                                                handleOpenEditEventModal(record);
                                                            }}
                                                            title="Edit event"
                                                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                                                        >
                                                            <Pencil className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setIsEventRecordsOpen(false);
                                                                setDeleteConfirmationDialog({
                                                                    isOpen: true,
                                                                    targetEvent: record,
                                                                    isDeleting: false,
                                                                });
                                                            }}
                                                            title="Delete event"
                                                            className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-500 hover:text-rose-700 transition-colors cursor-pointer"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                                                No event records match your query.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                open={deleteConfirmationDialog.isOpen}
                onOpenChange={(isOpen) =>
                    !isOpen && setDeleteConfirmationDialog({ isOpen: false, targetEvent: null, isDeleting: false })
                }
                size="sm"
            >
                <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mb-1">
                    <AlertCircle className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">Delete Event?</h3>
                <p className="text-xs text-slate-500 mt-1">
                    Are you sure you want to remove &quot;{deleteConfirmationDialog.targetEvent?.title}&quot;? This action cannot be undone.
                </p>
                <div className="pt-4 flex justify-end gap-2">
                    <Button
                        variant="outline"
                        onClick={() =>
                            setDeleteConfirmationDialog({ isOpen: false, targetEvent: null, isDeleting: false })
                        }
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="danger"
                        onClick={handleConfirmDeleteEvent}
                        isLoading={deleteConfirmationDialog.isDeleting}
                    >
                        Delete
                    </Button>
                </div>
            </Modal>
        </div>
    );
}
