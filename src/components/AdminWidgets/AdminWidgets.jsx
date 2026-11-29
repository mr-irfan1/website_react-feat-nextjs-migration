"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Loader2, ArrowUpRight } from "lucide-react";
import api from "@/lib/api";

const CALENDAR_WEEKDAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const AVATAR_BACKGROUND_PALETTE = [
    "bg-[#7F1D1D]",
    "bg-[#8B5E52]",
    "bg-[#BFA5A0]",
    "bg-[#D4B5B0]",
    "bg-[#1E3A8A]",
    "bg-[#0F766E]",
    "bg-[#701A75]",
];

/**
 * Calculates elapsed time string (e.g. "Just now", "18m ago", "2h ago").
 */
const formatRelativeElapsedTime = (timestamp) => {
    if (!timestamp) return "Just now";

    const parsedDate = new Date(timestamp);
    if (isNaN(parsedDate.getTime())) return "Recently";

    const elapsedMilliseconds = Date.now() - parsedDate.getTime();
    if (elapsedMilliseconds < 0) return "Upcoming";

    const elapsedSeconds = Math.floor(elapsedMilliseconds / 1000);
    if (elapsedSeconds < 60) return "Just now";

    const elapsedMinutes = Math.floor(elapsedSeconds / 60);
    if (elapsedMinutes < 60) return `${elapsedMinutes}m ago`;

    const elapsedHours = Math.floor(elapsedMinutes / 60);
    if (elapsedHours < 24) return `${elapsedHours}h ago`;

    const elapsedDays = Math.floor(elapsedHours / 24);
    if (elapsedDays < 30) return `${elapsedDays}d ago`;

    const elapsedMonths = Math.floor(elapsedDays / 30);
    if (elapsedMonths < 12) return `${elapsedMonths}mo ago`;

    const elapsedYears = Math.floor(elapsedMonths / 12);
    return `${elapsedYears}y ago`;
};

/**
 * Generates two-letter uppercase initials from any display name or title.
 */
const generateDisplayInitials = (displayName) => {
    if (!displayName || typeof displayName !== "string") return "AD";

    const nameParts = displayName.trim().split(/\s+/);
    if (nameParts.length === 1) {
        return nameParts[0].slice(0, 2).toUpperCase();
    }

    const firstInitial = nameParts[0][0];
    const lastInitial = nameParts[nameParts.length - 1][0];
    return `${firstInitial}${lastInitial}`.toUpperCase();
};

/**
 * Returns a deterministic, consistent avatar background color from the palette for a given string.
 */
const getAvatarBackgroundColor = (seedString = "") => {
    let characterHash = 0;
    for (let charIndex = 0; charIndex < seedString.length; charIndex++) {
        characterHash =
            seedString.charCodeAt(charIndex) + ((characterHash << 5) - characterHash);
    }
    const colorIndex = Math.abs(characterHash) % AVATAR_BACKGROUND_PALETTE.length;
    return AVATAR_BACKGROUND_PALETTE[colorIndex];
};

/**
 * Converts internal system role identifiers into clear human-friendly labels.
 */
const formatAdminRoleLabel = (systemRole = "") => {
    switch (systemRole) {
        case "master_admin":
            return "Master Administrator";
        case "rnd":
            return "Research & Development";
        case "webops":
            return "Web Operations Lead";
        case "pr":
            return "PR & Outreach";
        default:
            return (
                systemRole
                    .replace(/_/g, " ")
                    .replace(/\b\w/g, (character) => character.toUpperCase()) ||
                "Administrator"
            );
    }
};

/**
 * Formats a Date object into a standard "YYYY-MM-DD" calendar date key.
 */
const generateCalendarDateKey = (dateObject) => {
    const calendarYear = dateObject.getFullYear();
    const calendarMonth = String(dateObject.getMonth() + 1).padStart(2, "0");
    const calendarDay = String(dateObject.getDate()).padStart(2, "0");
    return `${calendarYear}-${calendarMonth}-${calendarDay}`;
};

export default function AdminWidgets({
    initialEvents = null,
    initialBlogs = null,
    initialPublications = null,
    initialAnnouncements = null,
    initialTeamMembers = null,
}) {
    // Live database datasets with SSR initial data hydration
    const [eventsList, setEventsList] = useState(initialEvents || []);
    const [blogsList, setBlogsList] = useState(initialBlogs || []);
    const [publicationsList, setPublicationsList] = useState(
        initialPublications || []
    );
    const [announcementsList, setAnnouncementsList] = useState(
        initialAnnouncements || []
    );
    const [teamMembersList, setTeamMembersList] = useState(
        initialTeamMembers || []
    );

    const hasInitialData = Boolean(
        initialEvents || initialBlogs || initialPublications
    );
    const [isLoadingDashboardData, setIsLoadingDashboardData] = useState(
        !hasInitialData
    );

    // Sync state if SSR props change
    useEffect(() => {
        if (initialEvents) setEventsList(initialEvents);
    }, [initialEvents]);

    useEffect(() => {
        if (initialBlogs) setBlogsList(initialBlogs);
    }, [initialBlogs]);

    useEffect(() => {
        if (initialPublications) setPublicationsList(initialPublications);
    }, [initialPublications]);

    useEffect(() => {
        if (initialAnnouncements) setAnnouncementsList(initialAnnouncements);
    }, [initialAnnouncements]);

    useEffect(() => {
        if (initialTeamMembers) setTeamMembersList(initialTeamMembers);
    }, [initialTeamMembers]);

    // Selected calendar month navigation state
    const [selectedCalendarMonth, setSelectedCalendarMonth] = useState(
        () => new Date()
    );

    // Fetch or revalidate all operational data concurrently from backend
    useEffect(() => {
        let isComponentMounted = true;

        const loadAllDashboardMetrics = async () => {
            if (!hasInitialData) {
                setIsLoadingDashboardData(true);
            }
            try {
                const [
                    eventsResponse,
                    blogsResponse,
                    publicationsResponse,
                    announcementsResponse,
                    teamUsersResponse,
                ] = await Promise.allSettled([
                    api.get("/events?all=true"),
                    api.get("/blogs?all=true"),
                    api.get("/publications?all=true"),
                    api.get("/announcements"),
                    api.get("/auth/users"),
                ]);

                if (!isComponentMounted) return;

                if (
                    eventsResponse.status === "fulfilled" &&
                    Array.isArray(eventsResponse.value.data)
                ) {
                    setEventsList(eventsResponse.value.data);
                }
                if (
                    blogsResponse.status === "fulfilled" &&
                    Array.isArray(blogsResponse.value.data)
                ) {
                    setBlogsList(blogsResponse.value.data);
                }
                if (
                    publicationsResponse.status === "fulfilled" &&
                    Array.isArray(publicationsResponse.value.data)
                ) {
                    setPublicationsList(publicationsResponse.value.data);
                }
                if (
                    announcementsResponse.status === "fulfilled" &&
                    Array.isArray(announcementsResponse.value.data)
                ) {
                    setAnnouncementsList(announcementsResponse.value.data);
                }
                if (teamUsersResponse.status === "fulfilled") {
                    const users =
                        teamUsersResponse.value.data?.data || teamUsersResponse.value.data;
                    if (Array.isArray(users)) {
                        setTeamMembersList(users);
                    }
                }
            } catch (error) {
                console.error("Failed to load dashboard metrics:", error);
            } finally {
                if (isComponentMounted) {
                    setIsLoadingDashboardData(false);
                }
            }
        };

        // If no initial data was provided by server, load immediately;
        // otherwise load in the background to ensure fresh data
        loadAllDashboardMetrics();

        return () => {
            isComponentMounted = false;
        };
    }, [hasInitialData]);

    // 1. CALENDAR: Map events by their date keys ("YYYY-MM-DD")
    const scheduledEventsByDate = useMemo(() => {
        const eventsMap = {};

        eventsList.forEach((eventItem) => {
            if (!eventItem.startTime) return;
            const eventStartDate = new Date(eventItem.startTime);
            if (isNaN(eventStartDate.getTime())) return;

            const calendarDateKey = generateCalendarDateKey(eventStartDate);
            if (!eventsMap[calendarDateKey]) {
                eventsMap[calendarDateKey] = [];
            }

            let categoryLabel = "Event";
            let eventStatus =
                eventItem.status || (eventItem.isActive ? "Published" : "In Review");

            try {
                if (eventItem.subtitle && String(eventItem.subtitle).startsWith("{")) {
                    const parsedMetadata = JSON.parse(eventItem.subtitle);
                    if (parsedMetadata.category) categoryLabel = parsedMetadata.category;
                    if (parsedMetadata.status) eventStatus = parsedMetadata.status;
                } else if (eventItem.subtitle) {
                    categoryLabel = eventItem.subtitle;
                }
            } catch {
                // Ignore subtitle JSON parsing failure
            }

            eventsMap[calendarDateKey].push({
                ...eventItem,
                eventId: eventItem.eventId || eventItem._id,
                category: categoryLabel,
                status: eventStatus,
                formattedStartTime: eventStartDate.toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                }),
            });
        });

        return eventsMap;
    }, [eventsList]);

    // Calendar Matrix Generator (Monday-first grid)
    const calendarMonthGridCells = useMemo(() => {
        const selectedYear = selectedCalendarMonth.getFullYear();
        const selectedMonthIndex = selectedCalendarMonth.getMonth();

        const firstDateOfCurrentMonth = new Date(
            selectedYear,
            selectedMonthIndex,
            1
        );
        const lastDateOfCurrentMonth = new Date(
            selectedYear,
            selectedMonthIndex + 1,
            0
        );

        // Convert JavaScript Sunday(0)-Saturday(6) to Monday(0)-Sunday(6)
        let startingDayOfWeekIndex = firstDateOfCurrentMonth.getDay() - 1;
        if (startingDayOfWeekIndex === -1) startingDayOfWeekIndex = 6;

        const totalDaysInCurrentMonth = lastDateOfCurrentMonth.getDate();
        const totalDaysInPreviousMonth = new Date(
            selectedYear,
            selectedMonthIndex,
            0
        ).getDate();

        const gridCells = [];

        // Previous month leading filler days
        for (
            let dayOffset = startingDayOfWeekIndex - 1;
            dayOffset >= 0;
            dayOffset--
        ) {
            const dayNumber = totalDaysInPreviousMonth - dayOffset;
            const previousMonthIndex =
                selectedMonthIndex === 0 ? 11 : selectedMonthIndex - 1;
            const previousYear =
                selectedMonthIndex === 0 ? selectedYear - 1 : selectedYear;
            const dateKey = `${previousYear}-${String(previousMonthIndex + 1).padStart(
                2,
                "0"
            )}-${String(dayNumber).padStart(2, "0")}`;

            gridCells.push({
                dayNumber,
                isCurrentMonth: false,
                dateKey,
            });
        }

        // Current month active days
        for (
            let currentDayNumber = 1;
            currentDayNumber <= totalDaysInCurrentMonth;
            currentDayNumber++
        ) {
            const dateKey = `${selectedYear}-${String(selectedMonthIndex + 1).padStart(
                2,
                "0"
            )}-${String(currentDayNumber).padStart(2, "0")}`;

            gridCells.push({
                dayNumber: currentDayNumber,
                isCurrentMonth: true,
                dateKey,
            });
        }

        // Next month trailing filler days (complete 35 or 42 cells)
        const totalGridCellsNeeded = gridCells.length > 35 ? 42 : 35;
        let trailingDayNumber = 1;
        const nextMonthIndex =
            selectedMonthIndex === 11 ? 0 : selectedMonthIndex + 1;
        const nextYear =
            selectedMonthIndex === 11 ? selectedYear + 1 : selectedYear;

        while (gridCells.length < totalGridCellsNeeded) {
            const dateKey = `${nextYear}-${String(nextMonthIndex + 1).padStart(
                2,
                "0"
            )}-${String(trailingDayNumber).padStart(2, "0")}`;

            gridCells.push({
                dayNumber: trailingDayNumber,
                isCurrentMonth: false,
                dateKey,
            });
            trailingDayNumber++;
        }

        return gridCells;
    }, [selectedCalendarMonth]);

    const formattedCalendarMonthTitle = useMemo(() => {
        return selectedCalendarMonth.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
        });
    }, [selectedCalendarMonth]);

    const navigateToPreviousMonth = () => {
        setSelectedCalendarMonth(
            (previousDate) =>
                new Date(previousDate.getFullYear(), previousDate.getMonth() - 1, 1)
        );
    };

    const navigateToNextMonth = () => {
        setSelectedCalendarMonth(
            (previousDate) =>
                new Date(previousDate.getFullYear(), previousDate.getMonth() + 1, 1)
        );
    };

    // 2. CONTENT QUEUE: Compile real pending and active queue items
    const pendingContentQueueItems = useMemo(() => {
        const queueItems = [];

        // Add real events to content queue
        eventsList.forEach((eventItem) => {
            const eventId = eventItem.eventId || eventItem._id;
            let eventStatus = eventItem.status || "In Review";
            let eventHostName = "Events Team";

            try {
                if (eventItem.subtitle && String(eventItem.subtitle).startsWith("{")) {
                    const parsedMetadata = JSON.parse(eventItem.subtitle);
                    if (parsedMetadata.status) eventStatus = parsedMetadata.status;
                    if (parsedMetadata.host) eventHostName = parsedMetadata.host;
                } else if (eventItem.isActive) {
                    eventStatus = eventItem.status || "Approved";
                }
            } catch {
                // Ignore subtitle JSON parsing failure
            }

            const eventDate = eventItem.startTime
                ? new Date(eventItem.startTime)
                : null;
            const scheduledTimeLabel =
                eventDate && !isNaN(eventDate.getTime())
                    ? eventDate.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                    })
                    : "Scheduled";

            let badgeColorStyle =
                "bg-[#FEF3C7] text-[#D97706] border border-amber-200/50";
            if (eventStatus === "Scheduled") {
                badgeColorStyle =
                    "bg-[#EFF6FF] text-[#2563EB] border border-blue-200/50";
            } else if (eventStatus === "Approved" || eventStatus === "Published") {
                badgeColorStyle =
                    "bg-[#ECFDF5] text-[#059669] border border-emerald-200/50";
            } else if (eventStatus === "Draft") {
                badgeColorStyle =
                    "bg-[#F1F5F9] text-[#64748B] border border-slate-200/50";
            }

            queueItems.push({
                uniqueId: `event-${eventId}`,
                targetHref: "/admin/events",
                title: eventItem.title,
                metadataSubtitle: `By ${eventHostName} • ${scheduledTimeLabel}`,
                statusLabel: eventStatus,
                statusBadgeStyle: badgeColorStyle,
                latestTimestamp: eventItem.updatedAt || eventItem.createdAt,
            });
        });

        // Add real blogs to content queue
        blogsList.forEach((blogItem) => {
            const blogId = blogItem.blogId || blogItem._id;
            let blogStatus = blogItem.status || "Draft";
            let blogAuthorName = blogItem.authorName || "Editorial Desk";

            try {
                if (
                    blogItem.organizationName &&
                    String(blogItem.organizationName).startsWith("{")
                ) {
                    const parsedMetadata = JSON.parse(blogItem.organizationName);
                    if (parsedMetadata.status) blogStatus = parsedMetadata.status;
                    if (parsedMetadata.author) blogAuthorName = parsedMetadata.author;
                } else if (blogItem.organizationName) {
                    blogAuthorName = blogItem.organizationName;
                }
            } catch {
                // Ignore organizationName JSON parsing failure
            }

            const publicationDate = blogItem.publishedAt
                ? new Date(blogItem.publishedAt)
                : null;
            const formattedDateLabel =
                publicationDate && !isNaN(publicationDate.getTime())
                    ? publicationDate.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                    })
                    : "Recently";

            let badgeColorStyle =
                "bg-[#F1F5F9] text-[#64748B] border border-slate-200/50";
            if (blogStatus === "In Review") {
                badgeColorStyle =
                    "bg-[#FEF3C7] text-[#D97706] border border-amber-200/50";
            } else if (blogStatus === "Scheduled") {
                badgeColorStyle =
                    "bg-[#EFF6FF] text-[#2563EB] border border-blue-200/50";
            } else if (blogStatus === "Approved" || blogStatus === "Published") {
                badgeColorStyle =
                    "bg-[#ECFDF5] text-[#059669] border border-emerald-200/50";
            }

            queueItems.push({
                uniqueId: `blog-${blogId}`,
                targetHref: `/admin/blogs/editor/${blogId}`,
                title: blogItem.title,
                metadataSubtitle: `By ${blogAuthorName} • ${formattedDateLabel}`,
                statusLabel: blogStatus,
                statusBadgeStyle: badgeColorStyle,
                latestTimestamp: blogItem.updatedAt || blogItem.createdAt,
            });
        });

        // Add real publications to content queue
        publicationsList.forEach((publicationItem) => {
            const publicationId =
                publicationItem.publicationId || publicationItem._id;
            const publicationStatus = publicationItem.status || "Published";
            const publicationDate = publicationItem.publishedAt
                ? new Date(publicationItem.publishedAt)
                : null;
            const formattedDateLabel =
                publicationDate && !isNaN(publicationDate.getTime())
                    ? publicationDate.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                    })
                    : "Recently";

            const badgeColorStyle =
                publicationStatus === "Draft"
                    ? "bg-[#F1F5F9] text-[#64748B] border border-slate-200/50"
                    : "bg-[#ECFDF5] text-[#059669] border border-emerald-200/50";

            queueItems.push({
                uniqueId: `publication-${publicationId}`,
                targetHref: "/admin/publications",
                title: publicationItem.title,
                metadataSubtitle: `By ${publicationItem.editor || publicationItem.authors || "Insights Desk"
                    } • ${formattedDateLabel}`,
                statusLabel: publicationStatus,
                statusBadgeStyle: badgeColorStyle,
                latestTimestamp:
                    publicationItem.updatedAt || publicationItem.createdAt,
            });
        });

        // Sort items by most recent timestamp descending
        queueItems.sort((firstItem, secondItem) => {
            const firstTime = new Date(firstItem.latestTimestamp || 0).getTime();
            const secondTime = new Date(secondItem.latestTimestamp || 0).getTime();
            return secondTime - firstTime;
        });

        return queueItems.slice(0, 5);
    }, [eventsList, blogsList, publicationsList]);

    // 3. CHANGE LOG: Real operational changes across events, blogs, publications, announcements
    const recentActivityLogEntries = useMemo(() => {
        const activityEntries = [];

        // Events audit entries
        eventsList.forEach((eventItem) => {
            const eventId = eventItem.eventId || eventItem._id;
            const isEntryUpdated = Boolean(
                eventItem.updatedAt && eventItem.updatedAt !== eventItem.createdAt
            );
            const recordTimestamp = eventItem.updatedAt || eventItem.createdAt;

            let eventActor = "Events Team";
            if (eventItem.createdBy) {
                const userMatch = teamMembersList.find(
                    (u) => String(u.userId || u._id) === String(eventItem.createdBy)
                );
                if (userMatch?.name) eventActor = userMatch.name;
            }
            if (eventActor === "Events Team" && eventItem.subtitle) {
                try {
                    if (String(eventItem.subtitle).startsWith("{")) {
                        const parsed = JSON.parse(eventItem.subtitle);
                        if (parsed.host) eventActor = parsed.host;
                        else if (parsed.author) eventActor = parsed.author;
                        else if (parsed.speaker) eventActor = parsed.speaker;
                    } else if (eventItem.subtitle) {
                        eventActor = eventItem.subtitle;
                    }
                } catch {}
            }
            if (eventItem.host) eventActor = eventItem.host;

            activityEntries.push({
                uniqueId: `activity-event-${eventId}`,
                targetHref: "/admin/events",
                actorName: eventActor,
                avatarInitials: generateDisplayInitials(eventActor),
                avatarBackgroundColor: getAvatarBackgroundColor(eventActor),
                actionTitle: isEntryUpdated ? "Event updated" : "Event created",
                actionDescription: eventItem.title,
                actionBadgeLabel: isEntryUpdated ? "Updated" : "Added",
                actionBadgeStyle: isEntryUpdated
                    ? "bg-[#DBEAFE] text-[#2563EB]"
                    : "bg-[#DCFCE7] text-[#16A34A]",
                timestamp: recordTimestamp,
                elapsedTimeString: formatRelativeElapsedTime(recordTimestamp),
            });
        });

        // Blogs audit entries
        blogsList.forEach((blogItem) => {
            const blogId = blogItem.blogId || blogItem._id;
            const isEntryUpdated = Boolean(
                blogItem.updatedAt && blogItem.updatedAt !== blogItem.createdAt
            );
            const recordTimestamp = blogItem.updatedAt || blogItem.createdAt;

            let blogActor = blogItem.authorName || blogItem.author;
            if (!blogActor && blogItem.organizationName) {
                try {
                    if (String(blogItem.organizationName).startsWith("{")) {
                        const parsed = JSON.parse(blogItem.organizationName);
                        if (parsed.author) blogActor = parsed.author;
                        else if (parsed.name) blogActor = parsed.name;
                    } else {
                        blogActor = blogItem.organizationName;
                    }
                } catch {}
            }
            if (!blogActor && blogItem.authorId) {
                const userMatch = teamMembersList.find(
                    (u) => String(u.userId || u._id) === String(blogItem.authorId)
                );
                if (userMatch?.name) blogActor = userMatch.name;
            }
            if (!blogActor) blogActor = "Editorial Desk";

            activityEntries.push({
                uniqueId: `activity-blog-${blogId}`,
                targetHref: `/admin/blogs/editor/${blogId}`,
                actorName: blogActor,
                avatarInitials: generateDisplayInitials(blogActor),
                avatarBackgroundColor: getAvatarBackgroundColor(blogActor),
                actionTitle: isEntryUpdated
                    ? "Blog post updated"
                    : "Blog post published",
                actionDescription: blogItem.title,
                actionBadgeLabel: isEntryUpdated ? "Updated" : "Added",
                actionBadgeStyle: isEntryUpdated
                    ? "bg-[#DBEAFE] text-[#2563EB]"
                    : "bg-[#DCFCE7] text-[#16A34A]",
                timestamp: recordTimestamp,
                elapsedTimeString: formatRelativeElapsedTime(recordTimestamp),
            });
        });

        // Publications audit entries
        publicationsList.forEach((publicationItem) => {
            const publicationId =
                publicationItem.publicationId || publicationItem._id;
            const isEntryUpdated = Boolean(
                publicationItem.updatedAt &&
                publicationItem.updatedAt !== publicationItem.createdAt
            );
            const recordTimestamp =
                publicationItem.updatedAt || publicationItem.createdAt;

            let pubActor = publicationItem.editor || publicationItem.authors;
            if (!pubActor && publicationItem.authorId) {
                const userMatch = teamMembersList.find(
                    (u) => String(u.userId || u._id) === String(publicationItem.authorId)
                );
                if (userMatch?.name) pubActor = userMatch.name;
            }
            if (!pubActor) pubActor = "Insights Desk";

            activityEntries.push({
                uniqueId: `activity-pub-${publicationId}`,
                targetHref: "/admin/publications",
                actorName: pubActor,
                avatarInitials: generateDisplayInitials(pubActor),
                avatarBackgroundColor: getAvatarBackgroundColor(pubActor),
                actionTitle: isEntryUpdated
                    ? "Publication updated"
                    : "Publication created",
                actionDescription: publicationItem.title,
                actionBadgeLabel: isEntryUpdated ? "Updated" : "Added",
                actionBadgeStyle: isEntryUpdated
                    ? "bg-[#DBEAFE] text-[#2563EB]"
                    : "bg-[#DCFCE7] text-[#16A34A]",
                timestamp: recordTimestamp,
                elapsedTimeString: formatRelativeElapsedTime(recordTimestamp),
            });
        });

        // Announcements audit entries
        announcementsList.forEach((announcementItem) => {
            const announcementId =
                announcementItem.announcementId || announcementItem._id;
            const isEntryUpdated = Boolean(
                announcementItem.updatedAt &&
                announcementItem.updatedAt !== announcementItem.addedAt
            );
            const recordTimestamp =
                announcementItem.updatedAt || announcementItem.addedAt;

            let annActor = announcementItem.author;
            if (!annActor && announcementItem.createdBy) {
                const userMatch = teamMembersList.find(
                    (u) => String(u.userId || u._id) === String(announcementItem.createdBy)
                );
                if (userMatch?.name) annActor = userMatch.name;
            }
            if (!annActor) annActor = "PR Team";

            activityEntries.push({
                uniqueId: `activity-ann-${announcementId}`,
                targetHref: "/admin",
                actorName: annActor,
                avatarInitials: generateDisplayInitials(annActor),
                avatarBackgroundColor: getAvatarBackgroundColor(annActor),
                actionTitle: isEntryUpdated
                    ? "Announcement updated"
                    : "Announcement added",
                actionDescription: announcementItem.announcementTitle,
                actionBadgeLabel: isEntryUpdated ? "Updated" : "Added",
                actionBadgeStyle: isEntryUpdated
                    ? "bg-[#FEF3C7] text-[#D97706]"
                    : "bg-[#DCFCE7] text-[#16A34A]",
                timestamp: recordTimestamp,
                elapsedTimeString: formatRelativeElapsedTime(recordTimestamp),
            });
        });

        // Sort audit activities by newest timestamp first
        activityEntries.sort((firstEntry, secondEntry) => {
            const firstTime = new Date(firstEntry.timestamp || 0).getTime();
            const secondTime = new Date(secondEntry.timestamp || 0).getTime();
            return secondTime - firstTime;
        });

        return activityEntries.slice(0, 5);
    }, [eventsList, blogsList, publicationsList, announcementsList, teamMembersList]);

    // 4. KEY ROLES: Real registered team accounts from users table
    const activeKeyRoleMembers = useMemo(() => {
        return teamMembersList.map((userAccount) => ({
            userId: userAccount.userId || userAccount._id,
            avatarInitials: generateDisplayInitials(userAccount.name),
            avatarBackgroundColor: getAvatarBackgroundColor(
                userAccount.email || userAccount.name
            ),
            fullName: userAccount.name || "Admin",
            roleTitle: formatAdminRoleLabel(userAccount.role),
            statusLabel: "Active",
            statusBadgeStyle: "bg-[#DCFCE7] text-[#16A34A]",
            lastActiveTimeString: `Active ${formatRelativeElapsedTime(
                userAccount.updatedAt || userAccount.createdAt
            )}`,
        }));
    }, [teamMembersList]);

    return (
        <div className="space-y-4 sm:space-y-6 w-full">
            {/* Background syncing status indicator */}
            {isLoadingDashboardData && (
                <div className="flex items-center gap-2 text-xs text-slate-500 py-1">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-500" />
                    <span>Syncing latest dashboard updates from database...</span>
                </div>
            )}

            {/* 2x2 Grid of Dashboard Widgets */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                {/* ========================================================
            1. MONTHLY CALENDAR WIDGET
        ======================================================== */}
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#D9D9D9] shadow-xs flex flex-col justify-between">
                    <div>
                        {/* Widget Header */}
                        <div className="flex items-center justify-between pb-4 sm:pb-5">
                            <div>
                                <h2 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight">
                                    Monthly Calendar
                                </h2>
                                <p className="text-xs text-[#94A3B8] mt-0.5">
                                    Upcoming events and editorial milestones
                                </p>
                            </div>

                            {/* Month Navigation Controls */}
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={navigateToPreviousMonth}
                                    className="p-1.5 rounded-lg border border-[#E2E8F0] text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
                                    title="Previous Month"
                                    aria-label="Previous Month"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <div className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-white text-xs sm:text-sm font-semibold text-slate-800 select-none min-w-[95px] text-center">
                                    {formattedCalendarMonthTitle}
                                </div>
                                <button
                                    type="button"
                                    onClick={navigateToNextMonth}
                                    className="p-1.5 rounded-lg border border-[#E2E8F0] text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
                                    title="Next Month"
                                    aria-label="Next Month"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Weekday Columns Header */}
                        <div className="grid grid-cols-7 gap-1.5 sm:gap-2 pb-2 text-center">
                            {CALENDAR_WEEKDAY_NAMES.map((weekdayName) => (
                                <div
                                    key={weekdayName}
                                    className="text-[11px] sm:text-xs font-medium text-[#94A3B8] select-none"
                                >
                                    {weekdayName}
                                </div>
                            ))}
                        </div>

                        {/* Calendar Days Matrix */}
                        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                            {calendarMonthGridCells.map((gridCell, cellIndex) => {
                                const eventsOnThisDate =
                                    scheduledEventsByDate[gridCell.dateKey] || [];
                                const hasScheduledEvents = eventsOnThisDate.length > 0;

                                return (
                                    <div
                                        key={`${gridCell.dateKey}-${cellIndex}`}
                                        className={`rounded-xl p-1.5 sm:p-2 min-h-[58px] sm:min-h-[70px] flex flex-col justify-between transition-all select-none ${hasScheduledEvents
                                            ? "bg-[#FEECEB] border border-[#FECDD3] shadow-xs"
                                            : gridCell.isCurrentMonth
                                                ? "bg-white border border-[#E2E8F0] hover:border-slate-300"
                                                : "bg-[#F8FAFC]/60 border border-[#F1F5F9]"
                                            }`}
                                    >
                                        {/* Day Number Label */}
                                        <span
                                            className={`text-xs font-semibold leading-none ${hasScheduledEvents
                                                ? "text-[#B91C1C] font-bold"
                                                : gridCell.isCurrentMonth
                                                    ? "text-[#334155]"
                                                    : "text-[#CBD5E1]"
                                                }`}
                                        >
                                            {gridCell.dayNumber}
                                        </span>

                                        {/* Scheduled Event Badges */}
                                        {hasScheduledEvents && (
                                            <div className="flex flex-col gap-0.5 sm:gap-1 mt-1">
                                                {eventsOnThisDate.slice(0, 1).map((eventItem) => (
                                                    <Link
                                                        key={eventItem.eventId}
                                                        href="/admin/events"
                                                        className="bg-[#7F1D1D] hover:bg-[#991B1B] text-white text-[9px] sm:text-[10px] font-semibold px-1.5 py-0.5 rounded-md inline-block text-center truncate leading-tight transition-colors"
                                                        title={`${eventItem.title} (${eventItem.category})`}
                                                    >
                                                        {eventItem.category || eventItem.title}
                                                    </Link>
                                                ))}
                                                {eventsOnThisDate.length > 1 && (
                                                    <span className="text-[9px] text-[#B91C1C] font-semibold pl-0.5">
                                                        +{eventsOnThisDate.length - 1} more
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* ========================================================
            2. CONTENT QUEUE WIDGET
        ======================================================== */}
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#D9D9D9] shadow-xs flex flex-col justify-between">
                    <div>
                        {/* Widget Header */}
                        <div className="flex items-center justify-between pb-4 sm:pb-5">
                            <div>
                                <h2 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight">
                                    Content Queue
                                </h2>
                                <p className="text-xs text-[#94A3B8] mt-0.5">
                                    Pending reviews and scheduled entries
                                </p>
                            </div>

                            {/* Total Items Counter Badge */}
                            <span className="bg-[#FEF2F2] text-[#991B1B] text-xs font-semibold px-2.5 py-0.5 rounded-full border border-[#FEE2E2] select-none">
                                {pendingContentQueueItems.length}{" "}
                                {pendingContentQueueItems.length === 1 ? "item" : "items"}
                            </span>
                        </div>

                        {/* Queue Items List */}
                        <div className="space-y-2.5 sm:space-y-3">
                            {pendingContentQueueItems.length > 0 ? (
                                pendingContentQueueItems.map((queueItem) => (
                                    <Link
                                        key={queueItem.uniqueId}
                                        href={queueItem.targetHref || "#"}
                                        className="group bg-white border border-[#E2E8F0] hover:border-[#861D1D] rounded-xl p-3 sm:p-3.5 flex items-center justify-between gap-3 shadow-xs transition-all block"
                                    >
                                        <div className="min-w-0 pr-2">
                                            <div className="flex items-center gap-1.5">
                                                <h3 className="font-semibold text-xs sm:text-sm text-[#0F172A] group-hover:text-[#861D1D] transition-colors truncate">
                                                    {queueItem.title}
                                                </h3>
                                                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                                            </div>
                                            <p className="text-[11px] sm:text-xs text-[#94A3B8] mt-0.5 truncate">
                                                {queueItem.metadataSubtitle}
                                            </p>
                                        </div>

                                        <span
                                            className={`text-[11px] sm:text-xs font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${queueItem.statusBadgeStyle}`}
                                        >
                                            {queueItem.statusLabel}
                                        </span>
                                    </Link>
                                ))
                            ) : (
                                <div className="py-8 text-center text-xs text-[#94A3B8]">
                                    No pending queue items found.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ========================================================
            3. CHANGE LOG WIDGET
        ======================================================== */}
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#D9D9D9] shadow-xs flex flex-col justify-between">
                    <div>
                        {/* Widget Header */}
                        <div className="flex items-center justify-between pb-4 sm:pb-5">
                            <div>
                                <h2 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight">
                                    Change Log
                                </h2>
                                <p className="text-xs text-[#94A3B8] mt-0.5">
                                    Recent changes to articles, blogs, and events
                                </p>
                            </div>

                            {/* Total Updates Counter Badge */}
                            <span className="bg-[#FEF2F2] text-[#991B1B] text-xs font-semibold px-2.5 py-0.5 rounded-full border border-[#FEE2E2] select-none">
                                {recentActivityLogEntries.length}{" "}
                                {recentActivityLogEntries.length === 1 ? "update" : "updates"}
                            </span>
                        </div>

                        {/* Recent Activity Items List */}
                        <div className="space-y-2.5 sm:space-y-3">
                            {recentActivityLogEntries.length > 0 ? (
                                recentActivityLogEntries.map((activityEntry) => (
                                    <Link
                                        key={activityEntry.uniqueId}
                                        href={activityEntry.targetHref || "#"}
                                        className="group bg-white border border-[#E2E8F0] hover:border-[#861D1D] rounded-xl p-3 sm:p-3.5 flex items-center justify-between gap-3 shadow-xs transition-all block"
                                    >
                                        {/* Avatar & Content Details */}
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div
                                                className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 select-none shadow-xs ${activityEntry.avatarBackgroundColor}`}
                                            >
                                                {activityEntry.avatarInitials}
                                            </div>
                                            <div className="min-w-0 pr-2">
                                                <div className="flex items-center gap-1.5">
                                                    <h3 className="font-semibold text-xs sm:text-sm text-[#0F172A] group-hover:text-[#861D1D] transition-colors truncate">
                                                        {activityEntry.actionTitle}
                                                    </h3>
                                                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                                                </div>
                                                <p className="text-[11px] sm:text-xs text-[#94A3B8] mt-0.5 truncate">
                                                    {activityEntry.actionDescription}
                                                    {activityEntry.actorName && (
                                                        <>
                                                            {" "}by{" "}
                                                            <span className="font-medium text-slate-600">
                                                                {activityEntry.actorName}
                                                            </span>
                                                        </>
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Action Badge & Elapsed Timestamp */}
                                        <div className="flex flex-col items-end shrink-0">
                                            <span
                                                className={`text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${activityEntry.actionBadgeStyle}`}
                                            >
                                                {activityEntry.actionBadgeLabel}
                                            </span>
                                            <span className="text-[10px] sm:text-[11px] text-[#94A3B8] mt-0.5 select-none">
                                                {activityEntry.elapsedTimeString}
                                            </span>
                                        </div>
                                    </Link>
                                ))
                            ) : (
                                <div className="py-8 text-center text-xs text-[#94A3B8]">
                                    No recent changes recorded yet.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ========================================================
            4. KEY ROLES WIDGET
        ======================================================== */}
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#D9D9D9] shadow-xs flex flex-col justify-between">
                    <div>
                        {/* Widget Header */}
                        <div className="flex items-center justify-between pb-4 sm:pb-5">
                            <div>
                                <h2 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight">
                                    Key Roles
                                </h2>
                                <p className="text-xs text-[#94A3B8] mt-0.5">
                                    Active admins and community leads
                                </p>
                            </div>

                            {/* Active Members Counter Badge */}
                            <span className="bg-[#FEF2F2] text-[#991B1B] text-xs font-semibold px-2.5 py-0.5 rounded-full border border-[#FEE2E2] select-none">
                                {activeKeyRoleMembers.length} active
                            </span>
                        </div>

                        {/* Role Members List */}
                        <div className="space-y-2.5 sm:space-y-3">
                            {activeKeyRoleMembers.length > 0 ? (
                                activeKeyRoleMembers.map((roleMember) => (
                                    <div
                                        key={roleMember.userId}
                                        className="bg-white border border-[#E2E8F0] rounded-xl p-3 sm:p-3.5 flex items-center justify-between gap-3 shadow-xs"
                                    >
                                        {/* Avatar & Role Details */}
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div
                                                className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 select-none shadow-xs ${roleMember.avatarBackgroundColor}`}
                                            >
                                                {roleMember.avatarInitials}
                                            </div>
                                            <div className="min-w-0 pr-2">
                                                <h3 className="font-semibold text-xs sm:text-sm text-[#0F172A] truncate">
                                                    {roleMember.fullName}
                                                </h3>
                                                <p className="text-[11px] sm:text-xs text-[#94A3B8] mt-0.5 truncate">
                                                    {roleMember.roleTitle}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Status Badge & Last Active Time */}
                                        <div className="flex flex-col items-end shrink-0">
                                            <span
                                                className={`text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${roleMember.statusBadgeStyle}`}
                                            >
                                                {roleMember.statusLabel}
                                            </span>
                                            <span className="text-[10px] sm:text-[11px] text-[#94A3B8] mt-0.5 select-none">
                                                {roleMember.lastActiveTimeString}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="py-8 text-center text-xs text-[#94A3B8]">
                                    No active role accounts loaded.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
