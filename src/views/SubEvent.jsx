"use client";

import React from "react";
import { useParams } from "next/navigation";
import EventPage from "../components/SubEvent/EventPage";
import { eventData } from "../data/eventdata";

const SubEvent = () => {
  const params = useParams();
  const eventId = params?.eventId;
  const event = eventId ? eventData[eventId] : null;

  if (!event) {
    return <div>Event not found</div>;
  }

  return (
    <div>
      <EventPage
        eventName={event.title}
        description={event.description}
        cards={event.cards}
      />
    </div>
  );
};

export default SubEvent;
