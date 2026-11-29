import React, { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const WEEKDAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const defaultCategoryBadgeStyle = (eventCategory = "") => {
    const normalizedCategory = String(eventCategory).toLowerCase();
    if (normalizedCategory.includes("research") || normalizedCategory.includes("brief")) {
        return "bg-[#D97706] text-white hover:bg-[#B45309]";
    }
    if (normalizedCategory.includes("spotlight")) {
        return "bg-[#4338CA] text-white hover:bg-[#3730A3]";
    }
    return "bg-[#B91C1C] text-white hover:bg-[#991B1B]";
};

export default function Calendar({
    eventList = [],
    selectedMonth: controlledSelectedMonth,
    onMonthChange,
    onSelectDate,
    onSelectEvent,
    getCategoryBadgeStyle = defaultCategoryBadgeStyle,
    className = "",
}) {
    // Support controlled or uncontrolled month selection
    const [internalSelectedMonth, setInternalSelectedMonth] = useState(() => new Date());
    const selectedCalendarMonth = controlledSelectedMonth || internalSelectedMonth;

    const changeMonth = (newDate) => {
        if (onMonthChange) {
            onMonthChange(newDate);
        } else {
            setInternalSelectedMonth(newDate);
        }
    };

    const handleNavigateToPreviousMonth = () => {
        changeMonth(
            new Date(selectedCalendarMonth.getFullYear(), selectedCalendarMonth.getMonth() - 1, 1)
        );
    };

    const handleNavigateToNextMonth = () => {
        changeMonth(
            new Date(selectedCalendarMonth.getFullYear(), selectedCalendarMonth.getMonth() + 1, 1)
        );
    };

    const formattedMonthAndYear = useMemo(() => {
        return selectedCalendarMonth.toLocaleString("en-US", { month: "long", year: "numeric" });
    }, [selectedCalendarMonth]);

    // Calendar Matrix Generator (Monday-start grid)
    const calendarGridDays = useMemo(() => {
        const currentYear = selectedCalendarMonth.getFullYear();
        const currentMonthIndex = selectedCalendarMonth.getMonth();

        const firstDayOfSelectedMonth = new Date(currentYear, currentMonthIndex, 1);
        const lastDayOfSelectedMonth = new Date(currentYear, currentMonthIndex + 1, 0);

        // Day of week: convert Sunday(0)-Saturday(6) to Monday(0)-Sunday(6)
        let startingDayOfWeekIndex = firstDayOfSelectedMonth.getDay() - 1;
        if (startingDayOfWeekIndex === -1) startingDayOfWeekIndex = 6;

        const totalDaysInCurrentMonth = lastDayOfSelectedMonth.getDate();
        const lastDayOfPreviousMonth = new Date(currentYear, currentMonthIndex, 0).getDate();

        const monthGridDays = [];

        // Previous month days to fill row 1 leading cells
        for (let offset = startingDayOfWeekIndex - 1; offset >= 0; offset--) {
            const dayNumber = lastDayOfPreviousMonth - offset;
            const prevMonthIndex = currentMonthIndex === 0 ? 11 : currentMonthIndex - 1;
            const prevYear = currentMonthIndex === 0 ? currentYear - 1 : currentYear;
            const dateKey = `${prevYear}-${String(prevMonthIndex + 1).padStart(2, "0")}-${String(dayNumber).padStart(2, "0")}`;
            monthGridDays.push({
                dayNumber,
                isCurrentMonth: false,
                dateKey,
            });
        }

        // Current month days
        for (let currentDayNumber = 1; currentDayNumber <= totalDaysInCurrentMonth; currentDayNumber++) {
            const dateKey = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, "0")}-${String(currentDayNumber).padStart(2, "0")}`;
            monthGridDays.push({
                dayNumber: currentDayNumber,
                isCurrentMonth: true,
                dateKey,
            });
        }

        // Next month trailing days to complete 35 or 42 grid cells
        const totalGridCellsNeeded = monthGridDays.length > 35 ? 42 : 35;
        let nextMonthDayNumber = 1;
        const nextMonthIndex = currentMonthIndex === 11 ? 0 : currentMonthIndex + 1;
        const nextYear = currentMonthIndex === 11 ? currentYear + 1 : currentYear;
        while (monthGridDays.length < totalGridCellsNeeded) {
            const dateKey = `${nextYear}-${String(nextMonthIndex + 1).padStart(2, "0")}-${String(nextMonthDayNumber).padStart(2, "0")}`;
            monthGridDays.push({
                dayNumber: nextMonthDayNumber,
                isCurrentMonth: false,
                dateKey,
            });
            nextMonthDayNumber++;
        }

        return monthGridDays;
    }, [selectedCalendarMonth]);

    // Group Events by Date Key for Easy Lookup
    const eventsGroupedByDate = useMemo(() => {
        const dateMap = {};
        eventList.forEach((eventItem) => {
            const dateKey = eventItem.calendarDate || (eventItem.startTime ? eventItem.startTime.split("T")[0] : null);
            if (dateKey) {
                if (!dateMap[dateKey]) dateMap[dateKey] = [];
                dateMap[dateKey].push(eventItem);
            }
        });
        return dateMap;
    }, [eventList]);

    const today = new Date();
    const todayYear = today.getFullYear();
    const todayMonth = today.getMonth();
    const todayDateNumber = today.getDate();

    return (
        <div className={`bg-white border border-[#D9D9D9] rounded-2xl p-3 sm:p-6 shadow-xs flex flex-col justify-between min-w-0 ${className}`}>
            <div>
                {/* Calendar Header with Navigation */}
                <div className="flex items-center justify-between pb-4">
                    <div>
                        <h2 className="text-base font-bold text-[#0F172A]">Monthly Calendar</h2>
                        <p className="text-xs text-[#94A3B8] mt-0.5">Upcoming events and editorial milestones</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handleNavigateToPreviousMonth}
                            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                            title="Previous month"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <span className="text-xs font-semibold text-[#1E293B] min-w-[80px] text-center select-none">
                            {formattedMonthAndYear}
                        </span>
                        <button
                            type="button"
                            onClick={handleNavigateToNextMonth}
                            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                            title="Next month"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Days of Week Header */}
                <div className="grid grid-cols-7 border-b border-[#F1F5F9] pb-2 text-center">
                    {WEEKDAY_NAMES.map((dayName) => (
                        <div key={dayName} className="text-[10px] sm:text-xs text-[#94A3B8] font-medium">
                            {dayName}
                        </div>
                    ))}
                </div>

                {/* Calendar Month Grid */}
                <div className="grid grid-cols-7 border-t border-l border-[#E2E8F0]/70 mt-1">
                    {calendarGridDays.map((gridCell, cellIndex) => {
                        const eventsOnThisDate = eventsGroupedByDate[gridCell.dateKey] || [];
                        const isToday =
                            gridCell.isCurrentMonth &&
                            todayYear === selectedCalendarMonth.getFullYear() &&
                            todayMonth === selectedCalendarMonth.getMonth() &&
                            todayDateNumber === gridCell.dayNumber;

                        return (
                            <div
                                key={`${gridCell.dateKey}-${cellIndex}`}
                                onClick={() => onSelectDate && onSelectDate(gridCell.dateKey)}
                                className={`min-h-[58px] sm:min-h-[92px] p-1 sm:p-2 border-r border-b border-[#E2E8F0]/70 flex flex-col justify-between transition-colors cursor-pointer ${gridCell.isCurrentMonth
                                    ? isToday
                                        ? "bg-blue-50/30 hover:bg-blue-50/60"
                                        : "bg-white hover:bg-slate-50/60"
                                    : "bg-slate-50/40 text-slate-300"
                                    }`}
                            >
                                <div className="flex justify-between items-start">
                                    <span
                                        className={`text-[10px] sm:text-xs font-semibold leading-none ${isToday
                                            ? "w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#1D68DC] text-white flex items-center justify-center -ml-0.5 -mt-0.5 sm:-ml-1 sm:-mt-1 shadow-xs"
                                            : gridCell.isCurrentMonth
                                                ? "text-[#475569]"
                                                : "text-[#CBD5E1]"
                                            }`}
                                    >
                                        {gridCell.dayNumber}
                                    </span>
                                </div>

                                {/* Event Pill Badges */}
                                <div className="flex flex-col gap-0.5 sm:gap-1 mt-1">
                                    {eventsOnThisDate.slice(0, 2).map((eventItem) => (
                                        <button
                                            key={eventItem.eventId}
                                            type="button"
                                            onClick={(clickEvent) => {
                                                clickEvent.stopPropagation();
                                                if (onSelectEvent) onSelectEvent(eventItem);
                                            }}
                                            className={`text-[8px] sm:text-[10px] font-semibold px-1 sm:px-2 py-0.5 rounded-full truncate text-left shadow-xs transition-transform hover:scale-102 cursor-pointer ${getCategoryBadgeStyle(
                                                eventItem.category
                                            )}`}
                                            title={`${eventItem.title} (${eventItem.category})`}
                                        >
                                            {eventItem.category || "Event"}
                                        </button>
                                    ))}
                                    {eventsOnThisDate.length > 2 && (
                                        <span className="text-[8px] sm:text-[10px] text-slate-400 font-medium pl-0.5 sm:pl-1">
                                            +{eventsOnThisDate.length - 2} more
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Calendar Footer */}
            <div className="flex items-center justify-between pt-4 mt-3 border-t border-[#F1F5F9] text-xs text-[#94A3B8]">
                <span>Total: {eventList.length} events</span>
            </div>
        </div>
    );
}
