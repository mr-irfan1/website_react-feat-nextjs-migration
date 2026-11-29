"use client";

import React from "react";
import { useParams } from "next/navigation";
import { splEventData } from "@/data/splEventData";
import SplEventPage from "@/components/SplEvent/SplEventPage";

const SplEvent = () => {
  const params = useParams();
  const eventId = params?.eventId;
  const splEvent = eventId ? splEventData[eventId] : null;

  if (!splEvent) {
    return <div>Event not found</div>;
  }

  return (
    <div>
      <SplEventPage
        eventName={splEvent.title}
        description={splEvent.description}
        categories={splEvent.Categories}
      />
    </div>
  );
};

export default SplEvent;
