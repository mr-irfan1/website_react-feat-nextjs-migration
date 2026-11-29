import React from "react"

const EventHead = ({ eventname }) => {
  return (
    <div className="relative w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]">
      {/* Full-width shadow */}
      <h1 className="absolute inset-x-0 top-1 sm:-top-4 text-[36px] sm:text-[60px] md:text-[72px] lg:text-[96px] xl:text-[108px] tracking-wide font-bold bg-gradient-to-b from-black to-slate-50 text-transparent bg-clip-text opacity-10 pointer-events-none uppercase whitespace-nowrap text-center select-none z-0">
        {eventname}
      </h1>
      {/* Centered content */}
      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="flex justify-center items-center py-6 xs:py-3 xl:py-8 md:py-5 border-b-2 border-[#861e1d]">
          <h1 className="text-[24px] sm:text-[36px] md:text-[44px] lg:text-[56px] xl:text-[64px] font-medium uppercase whitespace-nowrap text-center">
            {eventname}
          </h1>
        </div>
      </div>
    </div>
  )
}

export default EventHead