import React from "react";

const Watermark = (props) => {
  return (
    <div className="text-center py-10">
      <div className="relative">
        <h1 className="tracking-wider text-center font-bold absolute inset-x-0 top-0 text-4xl sm:text-6xl md:text-8xl bg-gradient-to-b from-black to-slate-50 inline-block text-transparent bg-clip-text opacity-5 pointer-events-none uppercase">
          {props.message ? props.message : "HEADING WATERMARK"}
        </h1>
      </div>
    </div>
  );
};

export default Watermark;
