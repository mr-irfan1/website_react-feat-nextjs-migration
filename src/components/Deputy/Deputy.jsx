import React from "react";

const Deputy = ({data}) => {
  return (
    <div className="select-none p-4 flex flex-col md:flex-row items-center justify-center gap-4">
      <div className="flex flex-col order-2 md:order-none">
        <div>
          <img
            src={data[1].image}
            className="w-[240px] h-[300px]"
            alt="Deputy Secretary"
          />
        </div>
        <div>
          <h2 className="uppercase text-center p-2 text-lg font-bold text-[#861D1D] tracking-[0.66px]">
            {data[1].name}
          </h2>
        </div>

        <div className="flex items-center justify-center gap-4">
          <img src="/linkedin.svg" alt="" onClick={() => {window.open(data[1].linkedIn)}} className="hover:cursor-pointer h-[20px] w-[20px]" />
          <a href={`mailto:${data[1].email}`}>
            <img src="/mail.svg" alt="" className="hover:cursor-pointer h-[20px] w-[20px]" />
          </a>
        </div>
      </div>
      <div className="order-1 md:order-none text-center md:text-left mb-4 md:mb-0">
        <h2 className="uppercase text-[24px] tracking-[10px] font-extralight">
          Deputy
        </h2>
        <h2 className="uppercase text-[24px] tracking-[10px] font-extralight">
          secretary
        </h2>
      </div>
    </div>
  );
};

export default Deputy;
