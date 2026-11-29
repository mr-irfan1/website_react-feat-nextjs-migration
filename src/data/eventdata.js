import _image1 from "./Assets/Research101/event1.webp";
import _image2 from "./Assets/Research101/event2.webp";
import _image3 from "./Assets/Research101/event3.webp";
import _image4 from "./Assets/FiresideChat/fsevent1.webp";
import _REimg1 from "./Assets/ResearchXplore/REEvent1.webp";
import _coverFiresideChat from "./Assets/cover/firesideChat.jpg";
import _coverGettingStarted from "./Assets/cover/gettingStarted.jpg";
import _coverResearch101 from "./Assets/cover/research101.jpg";
import _coverResearchXplore from "./Assets/cover/researchXplore.jpg";
import _SpotlightSession from "./Assets/SpotlightSession/Spotlightsession.png";

const unwrap = (img) => (typeof img === "string" ? img : img?.src || "");
const image1 = unwrap(_image1);
const image2 = unwrap(_image2);
const image3 = unwrap(_image3);
const image4 = unwrap(_image4);
const REimg1 = unwrap(_REimg1);
const coverFiresideChat = unwrap(_coverFiresideChat);
const coverGettingStarted = unwrap(_coverGettingStarted);
const coverResearch101 = unwrap(_coverResearch101);
const coverResearchXplore = unwrap(_coverResearchXplore);
const SpotlightSession = unwrap(_SpotlightSession);

export const eventData = {
  // "Project-Luminar": {
  //   title: "Project Luminar",
  //   description: "",
  //   imgSrc: "https://via.placeholder.com/452x567",
  //   to: "/event/Project-Luminar",
  //   cards: [],
  // },

  // "Carnival": {
  //   title: "Carnival",
  //   description: "",
  //   imgSrc: "https://via.placeholder.com/452x567",
  //   to: "/event/Carnival",
  //   cards: [],
  // },


  "Getting-Started": {
    title: "Getting Started",
    title2: "" ,
    description:
      "Start your journey as a member of RaSoR, through these specially curated videos.",
    imgSrc: coverGettingStarted, // Replace with actual image URL
    to: "/event/Getting-Started",
    cards: [
      {
        title: "Orientation",
        description:
          "Why and What’s Rasor, What drives the founders and Why they started it | What we have for YOU - The Orientation",
        link: "https://www.youtube.com/watch?v=ucsNu-1jeKk&list=PLxGxZvLgVTsVV_vIMrrMzOt75JtlZL-6k",
        image: image1,
        startTime: "",
        endTime: "",
      },
    ],
  },
  "Research-101": {
    title: "Research 101",
    title2:"",
    description:
      "An exclusive series of programs designed for both novice and advanced learners, featuring sessions led by renowned research experts from various top institutes worldwide",
    imgSrc: coverResearch101, // Replace with actual image URL
    to: "/event/Research-101",
    cards: [
      {
        title: "Episode 1",
        description:
          "Professor Ganapathy Krishnamurthi, a renowned researcher in Biomedical Engineering, conducting our first event Research 101 session",
        link: "https://www.youtube.com/watch?v=ucsNu-1jeKk&list=PLxGxZvLgVTsVV_vIMrrMzOt75JtlZL-6k",
        image: image1,
        startTime: "",
        endTime: "",
      },
      {
        title: "Episode 2",
        description:
          "Dr. Sarika Mahajan, an academician, trainer and Finance Professor at JBIMS, covered Literature Review and Hypothesis Development",
        link: "https://www.youtube.com/watch?v=8BFQr0K-qM0",
        image: image2,
        startTime: "",
        endTime: "",
      },
      {
        title: "Episode 3",
        description:
          "Dr. Atul Shiva, Associate Professor of Management at Chandigarh University, covered Research tools and Softwares",
        link: "https://www.youtube.com/watch?v=0S_pI5Lugec",
        image: image3,
        startTime: "",
        endTime: "",
      },
    ],
  },

  "Fireside-Chat": {
    title: "Fireside Chat",
    title2: "",
    description:
      "Experience the thrill, where leading researchers share their personal journeys in research and engage in interactive discussions with our community members",
    imgSrc: coverFiresideChat,
    to: "/event/Fireside-Chat",
    cards: [
      {
        title: "Episode 1",
        description:
          "Abhinandan Sethi, an upcoming research intern from Lakehead University, Canada and one of our  own BS Student.This interactive session covered his aspiration, suggestion and guidance on how to get research internships.",
        link: "https://www.youtube.com/watch?v=cB9bZ4L8PwU",
        image: image4,
        startTime: "",
        endTime: "",
      },
    ],
  },

  "Research-Xplore": {
    title: "Research Xplore",
    title2: "",
    description:
      "An in-depth exploration of various research fields by distinguished research professionals, our programs cater to all levels of expertise.",
    imgSrc: coverResearchXplore,
    to: "/event/Research-Xplore",
    cards: [
      {
        title: "Episode 1",
        description:
          "Juan Rocamonde, a Cambridge University Graduate and Founder at Vertebra AI talks about the latest trends and developments in AI safety, as well as the ethical and safety concerns that arise with the growing use of this powerful technology, future of AI and its impact on society.",
        link: "https://www.youtube.com/watch?v=E_jtvWxBm2Y",
        image: REimg1,
        startTime: "",
        endTime: "",
      },
    ],
  },

  "Spotlight-Session": {
    title: "Spotlight Session",
    title2: "",
    description:
      "This is a knowledge-driven journey, bringing research, innovation, and meaningful discussions to the forefront.",
    imgSrc: SpotlightSession,
    to: "/event/Spotlight-Session",
    cards: [
      {
        title: "Spotlight Session: CH - 1 | EP - 1",
        description:
          "Welcome to Episode 1, Chapter 1 of our Spotlight Session series! This marks a special beginning as the R&D Department joins the Monday sessions for the very first time. This episode, hosted by the secretary & deputy secretary: Samyuktha & Aditi, we feature two insightful talks by our speakers: Unseen problems: vapes in our environment -  by Abheek Soni A deep dive into how vaping impacts our surroundings and why awareness is essential. AIoT in occupancy detection - by Rathish Manivannan An exploration of the future where AI meets IoT to create smarter, more connected systems.",
        link: "https://www.youtube.com/watch?v=0YSjMZxfQic",
        image: SpotlightSession,
        startTime: "",
        endTime: "",
      },
      {
        title: "Spotlight Session: CH - 1 | EP - 2",
        description:
          "Welcome to Episode 2, Chapter 1 of our Spotlight Session series! This marks a special beginning as the R&D Department joins the Monday sessions for the very first time. This episode, hosted by the secretary & deputy secretary: Samyuktha & Aditi, we feature two insightful talks by our speakers: Can AI comprehend human thinking -  by Rohan Sharma A deep dive into how consciousness, LLMs, and true human cognition intermingle in today's modern research landscape. Brain Computer Interfaces - by Vishal Brain computing chips, implants, and augmenting human capabilities with tech",
        link: "https://www.youtube.com/watch?v=5IacCgKUlTQ",
        image: SpotlightSession,
        startTime: "",
        endTime: "",
      },
      {
        title: "Spotlight Session: CH - 1 | EP - 3",
        description:
          "Welcome to Episode 2, Chapter 1 of our Spotlight Session series! This marks a special beginning as the R&D Department joins the Monday sessions for the very first time. This episode, hosted by the secretary & deputy secretary: Samyuktha & Aditi, we feature two insightful talks by our speakers: Bridging Carbon and Code – Akshita Garg A closer look at how AI is influencing research and innovation in chemistry. AI-Generated Content in Modern Media – Abheek Soni An exploration of how AI is reshaping the way content is created and consumed today.",
        link: "https://www.youtube.com/watch?v=RcnHih34q1g",
        image: SpotlightSession,
        startTime: "",
        endTime: "",
      },
    ],
  },

};
