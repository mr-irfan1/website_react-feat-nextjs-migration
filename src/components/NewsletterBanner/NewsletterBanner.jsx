"use client";

import React, { useState } from "react"
import { X, Bell } from "lucide-react"

const NewsletterBanner = () => {
  const [isVisible, setIsVisible] = useState(true)

  if (!isVisible) return null

  return (
    <div className="bg-gradient-to-r from-[#DFA43A] to-[#F0C27B]">
      <div className="max-w-7xl mx-auto py-3 px-4 sm:px-12 relative">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-y-3 sm:gap-y-0 sm:gap-x-6">
          <div className="flex items-center gap-x-6">
            <div className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-[#231F20] bg-opacity-10">
              <Bell className="w-5 h-5 text-[#231F20]" />
            </div>
            <p className="text-[#231F20] text-base sm:text-lg font-medium text-center sm:text-left">
              <span className="hidden sm:inline">✨ </span>
              Stay updated with our Newsletter!
            </p>
          </div>

          <div className="flex items-center gap-x-4 sm:gap-x-6">
            <a
              href="https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=7270016577054396416"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-5 py-2 text-base font-semibold text-white bg-[#231F20] rounded-full hover:bg-opacity-60 transition-all duration-300 shadow-sm hover:shadow-md"
            >
              Subscribe Now
              <span className="hidden sm:inline ml-2">→</span>
            </a>
            <div className="relative w-10 h-10 flex items-center justify-center group">
              <button
                onClick={() => setIsVisible(false)}
                className="absolute inset-0 z-10 cursor-pointer rounded-full hover:bg-[#231F20] hover:bg-opacity-10 transition-all duration-300"
                aria-label="Close banner"
              >
                <span className="sr-only">Close</span>
              </button>
              <X className="w-5 h-5 text-[#231F20] pointer-events-none transition-all duration-300 group-hover:rotate-90 group-hover:text-[#861D1D] transform" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NewsletterBanner




