"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const ScrollToTop = ({ locomotiveScroll }) => {
  const pathname = usePathname();

  useEffect(() => {
    if (locomotiveScroll) {
      locomotiveScroll.scrollTo(0, { duration: 0, disableLerp: true });
      locomotiveScroll.update(); // Refresh Locomotive Scroll
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, locomotiveScroll]); // Runs every time route changes

  return null;
};

export default ScrollToTop;
