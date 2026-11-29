"use client";

import React, { useState, useEffect, useCallback } from "react";
import { BsArrowLeftCircle, BsArrowRightCircle } from "react-icons/bs";
import { RiMegaphoneFill } from "react-icons/ri";
import { motion } from "framer-motion";
import { useSwipeable } from "react-swipeable";
import MessageDialogBox from "../Messagedialogbox/MessageDialogBox";
import MessageDrawer from "../MessageDrawer/MessageDrawer";

const MessageBox = ({ isSmallScreen, messages = [] }) => {
  const [index, setIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);

  const nextMessage = useCallback(() => {
    if (!messages.length) return;
    setIndex((prevIndex) =>
      prevIndex === messages.length - 1 ? 0 : prevIndex + 1
    );
  }, [messages.length]);

  const prevMessage = useCallback(() => {
    if (!messages.length) return;
    setIndex((prevIndex) =>
      prevIndex === 0 ? messages.length - 1 : prevIndex - 1
    );
  }, [messages.length]);

  useEffect(() => {
    let intervalID;
    if (isSmallScreen && !isOpen && messages.length > 1) {
      intervalID = setInterval(nextMessage, 4000);
    }
    return () => clearInterval(intervalID);
  }, [isSmallScreen, isOpen, messages.length, nextMessage]);

  const handlers = useSwipeable({
    onSwipedLeft: nextMessage,
    onSwipedRight: prevMessage,
    preventDefaultTouchmoveEvent: true,
    trackMouse: true,
  });

  const textVariants = {
    initial: { opacity: 0, x: 50 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 50 },
  };

  const renderMessage = (text = "", isDesktop = true) => {
    const words = text.split(" ");
    const limit = isDesktop ? 10 : 8;
    const displayText =
      words.slice(0, limit).join(" ") + (words.length > limit ? "..." : "");

    if (index === 0 || index === 1) {
      return (
        <div className="flex justify-center items-center relative">
          <div className="absolute right-[calc(100%+0.5rem)] md:right-[calc(100%+1rem)] top-1/2 -translate-y-1/2">
            <div className="relative">
              <RiMegaphoneFill className="text-4xl md:text-5xl text-[#861D1D]" />
              <RiMegaphoneFill className="text-4xl md:text-5xl text-white absolute top-0 left-0 opacity-50" />
              <div className="absolute top-1/2 left-[60%] transform -translate-y-1/2 flex items-center">
                <div className="w-1 h-1 bg-yellow-400 rounded-full animate-ping mr-0.5" />
                <div className="w-1 h-2 bg-yellow-400 rounded-full animate-pulse mr-0.5" />
                <div className="w-1 h-3 bg-yellow-400 rounded-full animate-ping mr-0.5" />
              </div>
            </div>
          </div>
          <span>{displayText}</span>
        </div>
      );
    }
    return displayText;
  };

  if (!messages.length || !messages[index]) {
    return null;
  }

  return (
    <>
      <div
        className="flex w-full h-full items-center justify-center"
        {...handlers}
      >
        {!isSmallScreen && messages.length > 1 && (
          <BsArrowLeftCircle
            style={{ color: "#861D1D" }}
            className="h-[40px] w-[80px] hover:cursor-pointer"
            onClick={prevMessage}
          />
        )}

        <div className="flex w-[90%] h-full justify-around items-center overflow-hidden whitespace-nowrap">
          <motion.div
            key={index}
            variants={textVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.5 }}
          >
            <span className="text-red-700">
              <div className="hover:cursor-pointer">
                <div
                  className="hidden md:block font-bold"
                  onClick={() => {
                    setIsOpen(true);
                    setSelectedMessage(messages[index]);
                  }}
                >
                  {renderMessage(messages[index].announcementTitle, true)}
                </div>
                <div
                  className="block md:hidden p-10 font-bold text-lg"
                  onClick={() => {
                    setIsOpen(true);
                    setSelectedMessage(messages[index]);
                  }}
                >
                  {renderMessage(messages[index].announcementTitle, false)}
                </div>
              </div>
            </span>
          </motion.div>
        </div>

        {!isSmallScreen && messages.length > 1 && (
          <BsArrowRightCircle
            style={{ color: "#861D1D" }}
            className="h-[40px] w-[80px] hover:cursor-pointer"
            onClick={nextMessage}
          />
        )}
      </div>

      {!isSmallScreen ? (
        <MessageDialogBox
          isOpen={isOpen}
          setIsOpen={setIsOpen}
          message={selectedMessage?.announcementDescription}
          event={selectedMessage?.announcementLink}
        />
      ) : (
        <MessageDrawer
          isOpen={isOpen}
          setIsOpen={setIsOpen}
          message={selectedMessage?.announcementDescription}
          event={selectedMessage?.announcementLink}
        />
      )}
    </>
  );
};

export default MessageBox;
