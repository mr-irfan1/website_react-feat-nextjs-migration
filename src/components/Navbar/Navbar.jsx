"use client";

import React from "react";
import NavbarMobile from "./NavbarMobile";
import Navbardesktop from "./Navbardesktop";

const Navbar = () => {
  return (
    <>
      <header className="sticky top-0 z-50 w-full">
        <div className="block md:hidden">
          <NavbarMobile />
        </div>
        <div className="hidden md:block">
          <Navbardesktop />
        </div>
      </header>
    </>
  );
};

export default Navbar;
