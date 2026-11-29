"use client";

import React from "react";
import { sanitizeHtml } from "@/lib/sanitizeHtml";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "../ui/button";
import Link from "next/link";

const MessageDrawer = ({ isOpen, setIsOpen, message, event }) => {
  const safeRenderedMessage = sanitizeHtml(message || "");

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>
            <div className="flex flex-row gap-2">
              <img
                className="rounded-full h-[6vh] my-auto"
                src="/logorasor.svg"
                alt="Logo"
              />
              <div className="flex-col self-center">
                <h1 className="font-bold text-lg tracking-wider">RaSoR</h1>
              </div>
            </div>
            <hr className="border-[2px] mt-3 border-[#861D1D]" />
          </DrawerTitle>
        </DrawerHeader>
        <div
          className="mx-4"
          dangerouslySetInnerHTML={{ __html: safeRenderedMessage }}
        />
        <div className="flex justify-center items-center">
          <Link href={event ? `/splevent/${event}` : "/events"}>
            <Button className="my-8">Learn More</Button>
          </Link>
        </div>
      </DrawerContent>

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
    </Drawer>
  );
};

export default MessageDrawer;
