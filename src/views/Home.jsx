"use client";

import React, { useEffect } from "react";
import Announcement from "../components/Announcement/Announcement";
import Vision from "../components/Vision/Vision";
import Events from "../components/Events/Events";
import CounterSection from "../components/Counter/Counter";
import RecentEvents from "../components/Events/RecentEvents";
import Collaborate from "../components/Collaborate/Collaborate";
import Hero from "../components/Hero/Hero";
import Latest from "../components/Latest/Latest";

const Home = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div>
      <Hero />
      <Announcement id="Announcement" />
      <Vision id="Vision" />
      <Events id="Upcoming-events" />
      <RecentEvents id="Recent-events" />
      <Latest id="Latest" />
      <Collaborate id="Collaborate" />
      <CounterSection />
    </div>
  );
};

export default Home;
