import React from "react";
import EventHead from "../Eventheadsection/EventHead";

const transformToEmbedUrl = (url) => {
  const videoId = url.split("v=")[1]?.split("&")[0]; // Extract video ID
  return `https://www.youtube.com/embed/${videoId}`;
};

const EventPage = ({ eventName, description, cards }) => {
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
        <div className="absolute top-32 left-1/2 transform -translate-x-1/2 w-72 h-72 bg-yellow-300 rounded-full opacity-20 blur-[100px]"></div>
      </div>

      <div className="text-center max-w-4xl my-16 mx-auto relative z-10">
        <h1 className="text-4xl font-medium">EVENTS</h1>
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="space-y-12">
          {cards.map((card, index) => (
            <div key={card.title || index} className="bg-white rounded-2xl overflow-hidden shadow-xl p-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-8">
   
                  {/* Poster Section */}
                  <div className="lg:col-span-5">
                    <div className="aspect-[3/4] relative rounded-xl overflow-hidden">
                      <img
                        src={card.image}
                        alt={card.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Video and Content Section */}
                  <div className="lg:col-span-7 space-y-6">
                    <div className="aspect-video w-full">
                      <iframe
                        className="w-full h-full rounded-xl shadow-lg"
                        src={transformToEmbedUrl(card.link)}
                        title={card.title || "YouTube video player"}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-gray-900 mb-4">
                        {card.title}
                      </h2>
                      <p className="text-gray-600 leading-relaxed text-lg">
                        {card.description}
                      </p>
                    </div>
                  </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EventPage;
