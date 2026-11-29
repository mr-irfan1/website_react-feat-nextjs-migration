"use client";

import React, { useState } from "react";
import Button from "../Button/Button";
import VisionDialogBox from "../visiondialogbox/visiondialogbox";

const data = [
  {
    heading: "Journey So Far",
    text: "The Ramanujan Society of Research (RaSoR) at IIT Madras is shaping a vibrant research culture among its BS degree students. Through engaging events like Research 101, an exclusive program featuring renowned experts from top global institutes, Research Xplore, an in-depth dive into diverse research fields, and Fireside Chat, where top researchers share their journeys, RaSoR fosters curiosity and collaboration. With webinars and interactive discussions streamed on YouTube, the society connects students with academia and industry leaders. Committed to serving as a catalyst for research-driven excellence, RaSoR continues to inspire the next generation of scholars at IIT Madras.",
  },
  {
    heading: "Society's Message",
    text: "At the Ramanujan Society of Research (RaSoR), we believe that research is not just about finding answers—it’s about asking the right questions. Our mission is to cultivate a thriving research ecosystem among IIT Madras BS degree students, fostering intellectual curiosity, collaboration, and innovation. Through interactive webinars, expert-led discussions, and engaging events, we aim to bridge the gap between academia and industry, empowering students to explore diverse research fields.Regardless of background or experience, RaSoR serves as a vibrant marketplace of research knowledge—offering foundational guidance, in-depth technical expertise, and wisdom from industry veterans who have walked the path before. As a community, we strive to ignite curiosity, inspire excellence, and shape the future of research.",
  },
];

const Vision = ({ id }) => {
  return (
    <div
      id={id}
      className="flex flex-col md:flex-row justify-center gap-10 items-center my-[80px] mx-[16px]"
    >
      {data.map((item, index) => (
        <Card
          key={index}
          heading={item.heading}
          text={item.text}
          fullText={item.fullText}
        />
      ))}
    </div>
  );
};

export const Card = (props) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleClick = (e) => {
    e.preventDefault();
    setIsOpen(true);
  };

  return (
    <div
      style={{ boxShadow: "0px 8px 16px rgba(134, 29, 29, 0.5)" }}
      className="flex flex-col items-center w-full md:w-1/3 gap-y-7 border-x-2 border-t-2 border-b-[12px] border-[#DFA43A] p-5"
    >
      <h1 className="text-center text-[#861D1D] text-xl md:text-4xl">
        {props.heading}
      </h1>
      <p className="text-center text-[#4F4F4F] text-sm md:text-xl">
        {props.text.split(" ").slice(0, 18).join(" ")}
        {props.text.split(" ").length > 15 && " ..."}
      </p>
      <div className="text-sm md:text-xl" onClick={handleClick}>
        <Button label="View" />
      </div>

      <VisionDialogBox
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        message={props.text}
        heading={props.heading}
      />
    </div>
  );
};

export default Vision;
