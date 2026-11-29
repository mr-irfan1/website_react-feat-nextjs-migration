"use client";

import React, { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import "./Hero.css";
import useMobileDetect from "../Navbar/useMobileDetect";

function ScrollSection() {
  const sectionRef = useRef(null);
  const triggerRef = useRef(null);
  const rightRef = useRef(null);
  const textbox1 = useRef(null);
  const textbox2 = useRef(null);
  const imgRef = useRef(null);
  const circleRef = useRef(null);
  const circle2Ref = useRef(null);
  const isMobile=useMobileDetect();

  useGSAP(() => {
    gsap.registerPlugin(ScrollTrigger);

    // Desktop animations (unchanged)
    const desktopAnimation = gsap.matchMedia();

    desktopAnimation.add("(min-width: 768px)", () => {
      gsap.fromTo(
        sectionRef.current,
        {
          translateX: 0,
        },
        {
          translateX: "-300vw",
          ease: "none",
          duration: 8,
          scrollTrigger: {
            trigger: triggerRef.current,
            start: "top 20%",
            end: "bottom 80%",
            pin: ".right",
            pinSpacing: false,
          },
        }
      );

      gsap.to(textbox1.current, {
        opacity: 0,
        scrollTrigger: {
          trigger: textbox1.current,
          toggleActions: "restart pause reverse pause",
          scrub: true,
          pin: true,
          start: "top top",
          endTrigger: "nextDiv",
          end: "top top",
        },
      });

      gsap.to(circleRef.current, {
        rotate: 45,
        scale: 1.5,
        scrollTrigger: {
          trigger: circleRef.current,
          start: "top top",
          end: "+=100",
          scrub: true,
        },
      });

      gsap.to(circle2Ref.current, {
        x: "-85vw",
        ease: "power1.out",
        duration: 5,
        display: "block",
        scale: 1.5,
        scrollTrigger: {
          trigger: circleRef.current,
          start: "top top",
          end: "+=300",
          scrub: true,
          marker: true,
        },
      });

      gsap.to(textbox2.current, {
        opacity: 1,
        ease: "power1.out",
        scrollTrigger: {
          trigger: textbox1.current,
          toggleActions: "restart pause reverse pause",
          scrub: true,
          pin: true,
          start: "top top",
          end: "+=100",
        },
      });
    });

    // Mobile animations
    const mobileAnimation = gsap.matchMedia();

    mobileAnimation.add("(max-width: 767px)", () => {
      gsap.to(textbox1.current, {
        opacity: 0,
        y: -50,
        scrollTrigger: {
          trigger: textbox1.current,
          start: "top top",
          end: "center top",
          scrub: true,
        },
      });

      gsap.fromTo(
        textbox2.current,
        {
          opacity: 0,
          y: 50,
        },
        {
          opacity: 1,
          y: 0,
          scrollTrigger: {
            trigger: textbox1.current,
            start: "top top",
            end: "center top",
            scrub: true,
          },
        }
      );
    });
  }, []);

  return (
    <>
      <div
        ref={triggerRef}
        className="gallery flex flex-col sm:flex-row justify-around w-full bg-white overflow-x-hidden overflow-y-hidden"
      >
        <div className="flex flex-col w-5/5 sm:w-3/5 md:w-1/2 text-black font-semibold self-center mx-4 sm:mx-[5vw]">
          <div
            ref={textbox1}
            className="min-h-screen sm:h-[30vh] flex flex-col items-center sm:items-start justify-center sm:justify-start sm:mt-[20vh]"
          >
            {/* Desktop View */}
            <div className="hidden sm:block">
              <h1 className="text-7xl mb-3">Ramanujan</h1>
              <span className="text-7xl flex my-3">
                Society{" "}
                <img
                  ref={imgRef}
                  className="rounded-full h-[10vh] my-auto px-5"
                  src="/logorasor.svg"
                  alt="Logo"
                />
              </span>
              <h1 className="text-7xl"> of Research</h1>
              <h1 className="text-4xl font-thin mt-5">
                AN IITM BS DEGREE SOCIETY
              </h1>
            </div>

            {/* Mobile View */}
            <div className="sm:hidden text-center">
              <h1 className="text-5xl mb-4">Ramanujan Society</h1>
              <h1 className="text-5xl mb-8">of Research</h1>
              <img
                className="w-32 h-32 mx-auto mb-8 rounded-full"
                src="/logorasor.svg"
                alt="Logo"
              />
              <h2 className="text-xl font-light">AN IITM BS DEGREE SOCIETY</h2>
            </div>
          </div>
          {isMobile?(<div
            ref={textbox2}
            className="mb-[25vh] opacity-0 sm:hidden mobileview bg-[#861D1D] text-white w-screen p-6 m-0"
            id="About-us"
          >
            <h1 className="text-3xl flex flex-col items-center justify-center text-center sm:text-left sm:text-5xl">
              About Us
            </h1>
            <figure>
              <blockquote className="text-xl pt-4">
                <p className="italic text-justify sm:text-center md:text-center lg:text-center mx-auto">
                  An equation for me has no meaning unless it expresses a
                  thought of God.
                </p>
              </blockquote>
              <figcaption className="text-lg font-medium text-center mt-2 mb-3 italic">
                ~ Srinivasa Ramanujan
              </figcaption>
            </figure>
            <h1 className="text-lg sm:text-2xl font-normal py-[4vh] text-justify mt-2 p-4">
              Srinivasa Ramanujan, a man who knew infinity, was an Indian
              Mathematical Genius who shook the world with his discoveries.
              Though his journey was short, his research made notable
              discoveries and helped to evolve mathematics.
            </h1>
          </div>):(<div
            ref={textbox2}
            className="mb-[25vh] opacity-0 "
            id="About-us"
          >
            <h1 className="text-3xl flex flex-col items-center justify-center text-center sm:text-left sm:text-5xl">
              About Us
            </h1>
            <figure>
              <blockquote className="text-xl pt-4">
                <p className="italic text-justify sm:text-center md:text-center lg:text-center mx-auto">
                  An equation for me has no meaning unless it expresses a
                  thought of God.
                </p>
              </blockquote>
              <figcaption className="text-lg font-medium text-center mt-2 mb-3 italic">
                ~ Srinivasa Ramanujan
              </figcaption>
            </figure>
            <h1 className="text-lg sm:text-2xl font-normal py-[4vh] text-justify mt-2 p-4">
              Srinivasa Ramanujan, a man who knew infinity, was an Indian
              Mathematical Genius who shook the world with his discoveries.
              Though his journey was short, his research made notable
              discoveries and helped to evolve mathematics.
            </h1>
          </div>)}
          {/* Desktop View */}
          

          {/* Mobile View */}
          
        </div>
        <div
          ref={rightRef}
          className="hidden right lg:max-w-lg lg:w-full md:w-1/2 w-5/6 sm:flex flex-col"
        >
          <img
            className="object-cover z-10 object-center rounded mx-auto self-center pt-[13vh] pr-[5vw]"
            alt="hero"
            src="/MG-1.svg"
          />
          <img
            ref={circleRef}
            className="absolute object-center rounded mx-auto scale-150 self-center max-w-full"
            alt="hero"
            src="/circle.svg"
          />
          <img
            ref={circle2Ref}
            className="absolute object-center rounded mx-auto self-center pr-[7vw] scale-0 hidden max-w-full"
            alt="hero"
            src="/circle.svg"
          />
        </div>
      </div>
    </>
  );
}

export default ScrollSection;
