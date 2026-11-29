import _coverRasorDiplomacia from "./Assets/ResearchDiplomacia/1.png";

const coverRasorDiplomacia =
  typeof _coverRasorDiplomacia === "string"
    ? _coverRasorDiplomacia
    : _coverRasorDiplomacia?.src || "";

export const upcomingEventdata = [
  // {
  //   title: "Episode 1",
  //   description:
  //     "Juan Rocamonde, a Cambridge University Graduate and Founder at Vertebra AI talks about the latest trends and developments in AI safety, as well as the ethical and safety concerns that arise with the growing use of this powerful technology, future of AI and its impact on society.",
  //   link: "https://www.youtube.com/watch?v=E_jtvWxBm2Y",
  //   image: Img1,
  //   startTime: "2024-03-26T22:00:00", // ISO format
  //   endTime: "2024-03-26T23:00:00", // ISO format
  // },
  // {
  //   title: "Research Carnival",
  //   title2: "",
  //   description:
  //     "Coming Soon",
  //   image: Img2,
  //   isYt: false ,
  //   isActive: false,
  //   link: "",
  //   startTime: "",
  //   endTime: "",
  // },
  {
    title: "Rasor x Diplomacia",
    title2: "Research x Debate Conclave",
    description:
      "An individual participation event combining research guidance, debate presentations, and structured debate rounds.",
    image: coverRasorDiplomacia,
    isYt: false ,
    isActive: true,
    link: "/splevent/Diplomacia",
    startTime: "2024-03-29T19:30:00+05:30",
    endTime: "2024-04-01T19:30:00+05:30",
  },
];