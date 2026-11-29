"use client";

import React, { useEffect } from "react";
import EventCard from "../components/EventCard/Eventcard";
import EventHead from "../components/Eventheadsection/EventHead";
import { eventData } from "../data/eventdata";
import Link from "next/link";
import { splEventData } from "@/data/splEventData";

const Events = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const eventsArray = Object.values(eventData);
  const splEventsArray = Object.values(splEventData);

  return (
    <div className="min-h-screen bg-gray-50">
      <EventHead eventname={"EVENTS"} />
      <div className="events-section px-8 py-8">
        <div className="flex flex-wrap justify-center">
          {splEventsArray.map((event, index) => (
            <Link key={event.to || index} href={event.to}>
              <EventCard
                title={event.title}
                description={event.description}
                imgSrc={event.imgSrc}
              />
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap justify-center">
          {eventsArray.map((event, index) => (
            <Link key={event.to || index} href={event.to}>
              <EventCard
                title={event.title}
                description={event.description}
                imgSrc={event.imgSrc}
              />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Events;
