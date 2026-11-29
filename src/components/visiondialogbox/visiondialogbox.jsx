"use client";

import React from "react";
import { sanitizeHtml } from "@/lib/sanitizeHtml";
import { DialogContent, Dialog, DialogHeader, DialogTitle } from "../ui/dialog";

const VisionDialogBox = ({ isOpen, setIsOpen, message, heading }) => {
  const safeRenderedMessage = sanitizeHtml(message || "");

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent
        className="rounded-md max-w-[90vw] md:max-w-[40vw] max-h-[80vh] overflow-y-auto p-4"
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
        <div className="overflow-y-auto max-h-[60vh] pr-2">
          <div dangerouslySetInnerHTML={{ __html: safeRenderedMessage }} />
        </div>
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

export default VisionDialogBox;
