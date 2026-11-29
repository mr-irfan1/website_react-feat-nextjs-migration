"use client";

import React, { useState, useEffect, useRef } from "react";
import { upcomingEventdata } from "@/data/upcomingEventdata";
import Card from "../Card/Card";

const Events = ({id}) => {
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleAddToCalendar = (event) => {
    const { title, title2, startTime, endTime, description } = event;
    const t = title +" "+ title2;
    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      t
    )}&dates=${startTime.replace(/[-:]/g, "")}/${endTime.replace(
      /[-:]/g,
      ""
    )}&details=${encodeURIComponent(
      description
    )}&sf=true&output=xml`;

    window.open(googleCalendarUrl, "_blank");
  };

  return (
    <div className="events flex w-full bg-[#861D1D]" id={id}>
      <div className="flex flex-col w-full h-full md:pr-[80px] md:px-[40px] pb-[80px] border-r-2 border-white">
        <div className="flex flex-end md:justify-center relative py-10 px-10 w-full">
          <h1 className="text-white text-2xl md:text-4xl">UPCOMING EVENTS</h1>
          <div className="group" ref={dropdownRef}>
            {/* Button to toggle dropdown */}
            <button
              className="bg-white p-2 rounded-lg absolute right-10 top-10"
              onClick={() => setDropdownOpen(!isDropdownOpen)}
            >
              <svg
                width="40"
                height="40"
                viewBox="0 0 50 57"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M37.7849 7.12502V8.62502H39.2849H48.4991V12.4688V16.3125H1.49915V12.4688V12.4688L1.49919 8.62502H10.7134H12.2134V7.12502V1.50002H16.3563V7.12502V8.62502H17.8563H32.142H33.642V7.12502V1.5L37.7849 1.50001V7.12502ZM1.49915 51.6563V22.875H48.4991V54.5V55.5H1.49927L1.49915 51.6563Z"
                  stroke="#861D1D"
                  strokeWidth="3"
                />
                <rect x="7" y="29" width="10" height="4" fill="#861D1D" />
                <rect x="21" y="29" width="8" height="4" fill="#861D1D" />
                <rect x="7" y="44" width="10" height="4" fill="#861D1D" />
                <rect x="21" y="44" width="8" height="4" fill="#861D1D" />
                <rect x="33" y="29" width="10" height="4" fill="#861D1D" />
                <rect x="33" y="44" width="10" height="4" fill="#861D1D" />
              </svg>
            </button>
            {/* Dropdown */}
            <div
              className={`absolute right-0 top-[90px] bg-white border border-gray-300 rounded-lg shadow-lg z-10 w-52 ${
                isDropdownOpen ? "block" : "hidden"
              } sm:hidden`}
            >
              <p>Add To Calendar</p>
              {upcomingEventdata.map((event, index) => (
                <button
                  key={index}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-200"
                  onClick={() => handleAddToCalendar(event)}
                >
                  {event.title}
                </button>
              ))}
            </div>
            {/* For larger screens, hover triggers the dropdown */}
            <div className="hidden sm:visible group-hover:block absolute right-0 top-[90px] bg-white border border-gray-300 rounded-lg shadow-lg z-10 w-52">
                <p className="block w-full text-left px-4 py-2 font-semibold">Add to Calendar 📅</p>
                <hr />
              {upcomingEventdata.map((event, index) => (
                <button
                  key={index}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-200 rounded-lg"
                  onClick={() => handleAddToCalendar(event)}
                >
                  {event.title}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-col md:flex-row gap-[20px] md:gap-[60px] justify-center items-center pt-10 px-4">
          {upcomingEventdata.map((item, idx) => {
            return (
              <Card
                key={item.title || idx}
                title={item.title}
                title2={item.title2}
                item={item}
                style="w-[290px] sm:w-[390px] sm:h-[490px] h-[360px] md:w-[390px] md:h-[490px]"
              />
            );
          })}
        </div>
        
      </div>
    </div>
  );
};

export default Events;
