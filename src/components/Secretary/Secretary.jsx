import React from "react";

const Secretary = ({data}) => {
  return (
    <div className="select-none p-4 flex flex-col md:flex-row items-center justify-center gap-4">
      <h2 className="uppercase text-[24px] tracking-[10px] font-extralight order-1 md:order-none text-center md:text-left mb-4 md:mb-0">
        Secretary
      </h2>
      <div className="flex flex-col order-2 md:order-none">
        <div>
          <img
            src={data[0].image}
            className="w-[240px] h-[300px]"
            alt="Secretary"
          />
        </div>
        <div>
          <h2 className="uppercase text-center p-2 text-lg font-bold text-[#861D1D] tracking-[0.66px]">
            {data[0].name}
          </h2>
        </div>

        <div className="flex items-center justify-center gap-4">
          <img src="/linkedin.svg" alt="" onClick={() => {window.open(data[0].linkedIn)}} className="hover:cursor-pointer h-[20px] w-[20px]" />
          <a href={`mailto:${data[0].email}`}>
            <img src="/mail.svg" alt="" className="hover:cursor-pointer h-[20px] w-[20px]" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default Secretary;
