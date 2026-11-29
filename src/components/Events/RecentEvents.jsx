"use client";

import React, { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import Button from "../Button/Button";
import Card from "../Card/Card";
import { RecentEventData } from "../../data/recentEventdata";
import Link from "next/link";

function RecentEvents({ id }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [Autoplay()]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (emblaApi) {
      emblaApi.on("select", () => {
        setSelectedIndex(emblaApi.selectedScrollSnap());
      });
    }
  }, [emblaApi]);

  return (
    <div className="flex w-full" id={id}>
      <div className="flex flex-col w-full h-full px-4 md:px-[40px] pb-8 md:pb-[80px] border-r-0 md:border-r-2 border-white">
        <div className="flex justify-between py-6 md:py-10 w-full">
          <h1 className="text-2xl md:text-4xl">RECENT EVENTS</h1>
          <div className="text-base md:text-xl">
            <Link href="/events">
              <Button label="View all" />
            </Link>
          </div>
        </div>

        {/* Cards section */}
        <div className="hidden md:flex gap-[60px] h-[80%] justify-center pt-10">
          {RecentEventData.map((item, idx) => (
            <Card key={item.id || idx} item={item} />
          ))}
        </div>

        {/* Carousel for smaller screens */}
        <div className="md:hidden">
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex">
              {RecentEventData.map((item, idx) => (
                <div className="flex-[0_0_100%] min-w-0" key={item.id || idx}>
                  <Card item={item} />
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-center w-full gap-2 mt-4">
            {RecentEventData.map((_, index) => (
              <button
                key={index}
                className={`w-4 h-4 rounded-full transition-colors ${
                  index === selectedIndex
                    ? "bg-blue-500"
                    : "bg-gray-300 hover:bg-gray-400"
                }`}
                onClick={() => emblaApi && emblaApi.scrollTo(index)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default RecentEvents;
