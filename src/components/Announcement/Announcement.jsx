"use client";

import React, { useState, useEffect } from "react";
import "./Announcement.css";
import MessageBox from "../MessageBox/MessageBox";
import api from "@/lib/api";

export const Announcement = ({ id }) => {
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [autoOpenTriggered, setAutoOpenTriggered] = useState(false);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await api.get("/announcements");
        if (Array.isArray(res.data)) {
          setMessages(res.data);
        }
      } catch (error) {
        console.error("Error fetching announcements:", error);
      }
    };
    fetchMessages();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsSmallScreen(window.innerWidth < 768);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    if (!autoOpenTriggered) {
      const timer = setTimeout(() => {
        const firstAnnouncement = document.querySelector(".announcement-item");
        if (firstAnnouncement) {
          firstAnnouncement.click();
        }
        setAutoOpenTriggered(true);
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [autoOpenTriggered]);

  if (messages.length === 0) {
    return null;
  }

  return (
    <div
      className="border-y-2 flex items-center md:justify-between w-full h-[100px] mt-5 text-xl"
      id={id}
    >
      <div className="hidden md:flex w-[280px] justify-around text-white h-full items-center bg-[#861D1D] text-center">
        Announcement
      </div>

      <MessageBox
        isSmallScreen={isSmallScreen}
        autoOpenTriggered={autoOpenTriggered}
        messages={messages}
      />
    </div>
  );
};

export default Announcement;
