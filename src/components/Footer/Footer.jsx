"use client";

import React from "react";
import _Logo from "./Assets/logo.svg";
import _Mail from "./Assets/mail.svg";
import _LinkedIn from "./Assets/Linkedin.svg";
import _Insta from "./Assets/Insta.svg";
import _Youtube from "./Assets/youtube.svg";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const unwrap = (img) => (typeof img === "string" ? img : img?.src || "");
const Logo = unwrap(_Logo);
const Mail = unwrap(_Mail);
const LinkedIn = unwrap(_LinkedIn);
const Insta = unwrap(_Insta);
const Youtube = unwrap(_Youtube);

const Footer = () => {
  const data = [
    {
      Home: ["Announcement", "Upcoming events", "Recent events", "Collaborate"],
      About: ["About Us", "Our Vision", "Society's Structure", "Our Team"],
      Events: [
        "Research 101",
        "FireSide Chat",
        "Research Xplore",
        "Research Summit",
        "Lumen Saga",
      ],
      "Contacts us": ["Organization"],
      "Join us": ["Volunteer", "Member"],
    },
  ];
  const getRoute = (section, item) => {
    const routes = {
      About: {
        "About Us": "/about-us",
        "Our Vision": "/about-us#Vision",
        "Our Team": "/team",
      },
      Events: {
        "Research 101": "/event/Research-101",
        "FireSide Chat": "/event/Fireside-Chat",
        "Research Xplore": "/event/Research-Xplore",
        "Research Summit": "/splevent/Research-Summit",
        "Lumen Saga": "/splevent/Lumen-Saga",
      },
      "Contacts us": {
        Organization: "/Contact-us",
      },
      "Join us": {
        Volunteer: "/Join-us",
        Member: "/Join-us",
      },
    };

    return routes[section]?.[item] || "#";
  };

  const handleLinkClick = () => {
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }
  };

  return (
    <div className="bg-[#231F20] flex flex-col pb-5">
      {/* Top section with logo and contact info */}
      <div className="flex flex-col md:flex-row justify-between px-4 md:px-10">
        <div className="py-5 md:py-10 flex flex-col md:flex-row gap-4 md:gap-10 items-center">
          <img
            src={Logo || "/placeholder.svg"}
            alt="logo"
            className="w-[80px] md:w-[100px]"
          />
          <h1 className="text-white text-lg md:text-2xl text-center md:text-left">
            RAMANUJAN SOCIETY OF RESEARCH
            <br />
            <span className="font-thin">IITM BS DEGREE</span>
          </h1>
        </div>
        <div className="py-5 md:py-10 flex flex-col md:flex-row justify-center md:justify-start items-center gap-4">
          <div className="flex flex-col gap-y-4">
            <div className="flex justify-center items-center gap-2">
              <a
                href="https://www.linkedin.com/company/rasor-iitm/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={LinkedIn || "/placeholder.svg"}
                  alt="LinkedIn"
                  className="hover:scale-125 hover:duration-200 duration-200 h-[20px] cursor-pointer"
                />
              </a>
              <a
                href="https://www.instagram.com/rasor_iitm/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={Insta || "/placeholder.svg"}
                  alt="Instagram"
                  className="hover:scale-125 hover:duration-200 duration-200 h-[20px] cursor-pointer"
                />
              </a>
              <a
                href="https://www.youtube.com/@rasor_iitm"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={Youtube || "/placeholder.svg"}
                  alt="YouTube"
                  className="hover:scale-125 hover:duration-200 duration-200 h-[20px] cursor-pointer"
                />
              </a>
            </div>
            <div className="flex justify-center items-center gap-2">
              <a href="mailto:research.society@study.iitm.ac.in">
                <img
                  src={Mail || "/placeholder.svg"}
                  alt="Email"
                  className="hover:scale-125 hover:duration-200 duration-200 h-[20px] cursor-pointer"
                />
              </a>
              <a
                href="mailto:research.society@study.iitm.ac.in"
                className="font-thin text-white text-sm md:text-base"
              >
                research.society@study.iitm.ac.in
              </a>
            </div>
            <Button
              variant="outline"
              className="mt-2 bg-white text-[#231F20] hover:bg-[#231F20] hover:text-white border-white transition-colors duration-300"
              onClick={() =>
                window.open(
                  "https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=7270016577054396416",
                  "_blank"
                )
              }
            >
              <span className="text-sm md:text-base">Join our Newsletter</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Navigation links section */}
      <div className="py-5 border-b-[1px] border-t-[2px] border-white px-4 md:px-0">
        {data.map((item, index) => (
          <div
            key={index}
            className="grid grid-cols-2 md:flex md:justify-around text-white gap-y-8 md:gap-y-0"
          >
            {Object.keys(item).map((key, idx) => (
              <div key={idx} className="px-2 md:px-0">
                <h1 className="pb-2 font-semibold text-sm md:text-base">
                  {key}
                </h1>
                <ul>
                  {item[key].map((subItem, subIndex) => {
                    const route = getRoute(key, subItem);
                    return (
                      <li
                        key={subIndex}
                        className="font-thin text-xs md:text-sm py-1 cursor-pointer hover:scale-110 hover:duration-500 duration-500"
                      >
                        {route !== "#" ? (
                          <Link href={route} onClick={handleLinkClick}>
                            {subItem}
                          </Link>
                        ) : (
                          <a href={`#${subItem.replace(/\s+/g, "-")}`}>
                            {subItem}
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Copyright section */}
      <div className="pt-2 flex justify-center items-center">
        <h1 className="font-thin text-[#bfb6b6] text-sm md:text-base pr-2">
          © {new Date().getFullYear()} | All Rights Reserved{" "}
        </h1>
      </div>
    </div>
  );
};

export default Footer;