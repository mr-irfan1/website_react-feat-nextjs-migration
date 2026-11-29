"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { eventData } from "@/data/eventdata";
import { splEventData } from "@/data/splEventData";

const EventsDropdown = ({ handleItemClick, mobile }) => {
  const pathname = usePathname();
  const Events = Object.values(eventData);
  const SplEvents = Object.values(splEventData);
  const isActive =
    pathname === "/events" ||
    pathname?.startsWith("/event/") ||
    pathname?.startsWith("/splevent/");

  return (
    <div className="dropdown relative group">
      <Link
        className={`dropbtn hover:text-red-800 py-2 px-4 block font-normal ${
          mobile ? "text-xl" : "text-2xl"
        } ${isActive ? "text-red-800 font-bold underline underline-offset-8" : ""}`}
        href="/events"
        onClick={() => handleItemClick("Event")}
      >
        Events
      </Link>
      <div className="dropdown-content absolute hidden group-hover:block bg-white shadow-lg rounded-lg w-56 z-50">
        {/* Participating Events Section */}
        <div className="py-2 border-b-2">
          <div className="pl-4 mt-2">
            {SplEvents.map((event) => (
              <Link
                key={event.to}
                href={event.to}
                className={`block text-sm py-2 px-2 relative rounded rounded-r-none ${
                  event.isOngoing
                    ? "bg-green-100"
                    : event.Upcoming
                    ? "bg-orange-100"
                    : "bg-white"
                } hover:!bg-red-800 hover:!text-white`}
              >
                {event.title}
                {event.isOngoing && (
                  <span className="absolute top-0 right-0 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-bl-md animate-pulse">
                    Ongoing
                  </span>
                )}
                {event.Upcoming && (
                  <span className="absolute top-0 right-0 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-bl-md animate-pulse">
                    Upcoming
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
        {/* Normal Events Section */}
        <div className="border-gray-200 py-2">
          <div className="pl-4 mt-2">
            {Events.map((event) => (
              <Link
                key={event.to}
                href={event.to}
                className={`block text-sm py-2 px-2 relative rounded rounded-r-none ${
                  event.isOngoing
                    ? "bg-green-100"
                    : event.Upcoming
                    ? "bg-orange-100"
                    : "bg-white"
                } hover:!bg-red-800 hover:!text-white`}
              >
                {event.title}
                {event.isOngoing && (
                  <span className="absolute top-0 right-0 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-bl-md animate-pulse">
                    Ongoing
                  </span>
                )}
                {event.Upcoming && (
                  <span className="absolute top-0 right-0 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-bl-md animate-pulse">
                    Upcoming
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventsDropdown;