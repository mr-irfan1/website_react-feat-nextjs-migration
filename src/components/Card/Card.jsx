"use client";

import _YouTube from "./Youtube-1.png";
import "./Card.css";

const YouTube = typeof _YouTube === "string" ? _YouTube : _YouTube?.src || "";

const Card = ({ item, style }) => {
  const imageSrc =
    typeof item.image === "string" ? item.image : item.image?.src || "";

  return (
    <div
      className={`relative border-2 sm:border-4 md:border-[6px] border-white ${style}`}
    >
      <div className="card shadow-md overflow-hidden relative group">
        {/* Image Section */}
        <div className="img shadow-md overflow-hidden relative">
          <img
            src={imageSrc}
            className="poster duration-[400ms] w-full h-full object-cover sm:object-scale-down"
            alt="Poster"
          />
        </div>

        {/* Card Body Section */}
        <div
          className="faustina-300 card-body w-full h-full absolute top-0 right-[-100%] bg-[#000000b6]
                     backdrop-blur-[5px] text-[#fff] p-4 sm:p-6 md:p-[30px]
                     flex transition-all duration-500 ease-in-out group-hover:right-0
                     max-h-full overflow-y-auto scrollbar-thin scrollbar-thumb-[#bf3838]/60
                     min-h-0"
        >
          <div className="flex flex-col w-full my-auto md:my-0 lg:my-auto">
            <h1 className="text-2xl sm:text-3xl md:text-4xl">{item.title}</h1>
            <h2 className="text-xl sm:text-2xl md:text-3xl">{item.title2}</h2>
            <p className="text-base sm:text-lg md:text-xl roboto-condensed-300 leading-[24px] sm:leading-[27px] md:leading-[30px] mt-4 sm:mt-6 md:mt-[40px] pb-4 sm:pb-6 md:pb-10">
              {item.description}
            </p>

            {item.isYt ? (
              <a
                href={item.link}
                className="text-[#bf3838] roboto-condensed-300 text-base sm:text-lg md:text-xl flex items-center justify-center bg-[#fff] rounded-[5px] py-1 sm:py-1.5 md:py-2"
              >
                <button className="flex flex-wrap items-center justify-center">
                  <span className="inline md:hidden lg:inline">Watch on</span>
                  <img
                    className="w-[24px] sm:w-[28px] md:w-[32px] h-[15px] sm:h-[17px] md:h-[20px] pl-1 sm:pl-1.5 md:pl-2 pr-0.5 sm:pr-0.75 md:pr-1"
                    src={YouTube}
                    alt="YouTube"
                  />
                  <span className="pl-1">YouTube</span>
                </button>
              </a>
            ) : (
              <a
                href={item.isActive ? item.link : "#"}
                className="text-[#bf3838] roboto-condensed-300 text-base sm:text-lg md:text-xl flex items-center justify-center bg-[#fff] rounded-[5px] py-1 sm:py-1.5 md:py-2"
              >
                <button
                  className={`flex items-center font-bold ${
                    !item.isActive ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                  disabled={!item.isActive}
                >
                  Register Now !
                </button>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Card;
