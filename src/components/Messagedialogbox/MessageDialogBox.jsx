"use client";

import React from "react";
import { sanitizeHtml } from "@/lib/sanitizeHtml";
import { DialogContent, Dialog, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import Link from "next/link";

const MessageDialogBox = ({
  isOpen,
  setIsOpen,
  message,
  heading,
  event,
  authors,
  editor,
  downloadLink,
}) => {
  const safeRenderedMessage = sanitizeHtml(message || "");

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent
        className="rounded-md max-w-[80vw] md:max-w-[40vw]"
        aria-describedby="dialog-description"
      >
        <DialogHeader>
          <DialogTitle className="flex flex-col gap-y-3">
            <div className="flex flex-row gap-3">
              <img
                className="rounded-full h-[8vh] my-auto"
                src="/logorasor.svg"
                alt="Logo"
              />
              <div className="flex-col self-center">
                <h1 className="font-bold text-xl tracking-wider">RaSoR</h1>
                {heading && (
                  <h2 className="text-lg text-[#861D1D]">{heading}</h2>
                )}
              </div>
            </div>
            <hr className="border-[2px] border-[#861D1D]" />
          </DialogTitle>
        </DialogHeader>

        {downloadLink ? (
          <div className="flex flex-col gap-4">
            {authors && (
              <p className="text-sm text-[#4F4F4F]">
                <span className="font-semibold">Author(s):</span> {authors}
              </p>
            )}
            {editor && (
              <p className="text-sm text-[#4F4F4F]">
                <span className="font-semibold">Editor:</span> {editor}
              </p>
            )}
            <div className="flex justify-center items-center">
              <a href={downloadLink} target="_blank" rel="noopener noreferrer">
                <Button>Click to Download / Read</Button>
              </a>
            </div>
          </div>
        ) : (
          <>
            <div dangerouslySetInnerHTML={{ __html: safeRenderedMessage }} />
            <div className="flex justify-center items-center">
              <Link href={event ? `/splevent/${event}` : "/events"}>
                <Button>Learn More</Button>
              </Link>
            </div>
          </>
        )}
      </DialogContent>

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
          aria-hidden="true"
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(false);
          }}
        ></div>
      )}
    </Dialog>
  );
};

export default MessageDialogBox;
