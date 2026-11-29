import React from "react";
import EventHead from "../Eventheadsection/EventHead";
import EventTabs from "../EventTabs/Tabs";

interface SplEventPageProps {
  eventName: string;
  description: string;
  categories: Record<string, any>;
}

const SplEventPage = ({ eventName, description, categories }: SplEventPageProps) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative bg-gray-100 pb-8 px-4">
        <div className="text-center max-w-4xl mx-auto relative z-10">
          <EventHead eventname={eventName} />
          <p className="mt-4 text-2xl text-gray-700">{description}</p>
        </div>
        <div className="mt-8 border-t-2 border-yellow-400 max-w-4xl mx-auto"></div>

        {/* Background Circles */}
        <div className="absolute -top-10 left-0 w-40 h-40 bg-yellow-300 rounded-full opacity-30 blur-2xl"></div>
        <div className="absolute -top-10 right-0 w-64 h-64 bg-yellow-300 rounded-full opacity-30 blur-2xl"></div>
        {/* <div className="pb-4 absolute top-32 left-1/2 transform -translate-x-1/2 w-72 h-72 bg-yellow-300 rounded-full opacity-20 blur-[100px]"></div> */}
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8"> 
        <div className="space-y-12">
          <EventTabs categories={categories} />
        </div>
      </div>
    </div>
  );
};

export default SplEventPage;
