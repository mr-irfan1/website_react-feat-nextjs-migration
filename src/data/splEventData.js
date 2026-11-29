import _coverLumenSaga from "./Assets/cover/LUMEN SAGA_maineventposter.png";
import _coverResearchSummit from "./Assets/cover/Copy of RESEARCH SUMMIT.png";
import _coverRasorDiplomacia from "./Assets/ResearchDiplomacia/1.png";

const unwrap = (img) => (typeof img === "string" ? img : img?.src || "");
const coverLumenSaga = unwrap(_coverLumenSaga);
const coverResearchSummit = unwrap(_coverResearchSummit);
const coverRasorDiplomacia = unwrap(_coverRasorDiplomacia);

export const splEventData = {
  "Diplomacia": {
    title: "RaSoR × Diplomacia",
    description: "Research × Debate Conclave - An individual participation event combining research guidance, debate presentations, and structured debate rounds.",
    imgSrc: coverRasorDiplomacia,
    to: "/splevent/Diplomacia",
    isOngoing: true,
    Upcoming: false,
    Categories: {
      link: {
        text: "Download the brochure",
        url: "https://docs.google.com/document/d/1-fjG2grEV3uDAQCrHJ_nX1la0w9l6MtpxXMLCnLN4BM/export?format=pdf",
        registerUrl: "/splevent/Diplomacia/register",
      },
      "Overview": {
        description: "Event Overview",
        subtitle: "Everything You Need to Know",
        content: [
          {
            heading: "Description",
            list: [
              "Day 1 - Learn & Prepare: A short session to guide participants on how to approach topics, build compelling arguments with research backing, and master the art of structuring thoughts for debate presentations.",
              "Day 2 - Create & Present: Receive a topic on the spot, choose your stance (For or Against), prepare a PPT-based presentation, and present to judges for evaluation.",
              "Day 3 - Compete & Win: Selected participants from Round 2 compete in head-to-head debate format with judges evaluating argumentation quality.",
            ],
          },
        ],
      },
      "Day-1": {
        description: "Research Guidance Session",
        subtitle: "Learn & Prepare",
        content: [
          {
            heading: "About",
            list: [
              "A short session to guide participants on how to approach topics",
              "Learn how to build compelling arguments with research backing",
              "Master the art of structuring your thoughts for debate presentations",
            ],
          },
          {
            heading: "Timeline",
            list: [
              "📅 29th April",
              "⏰ 7:30 PM",
            ],
          },
        ],
      },
      "Day-2": {
        description: "Research Presentation Round",
        subtitle: "Create & Present",
        content: [
          {
            heading: "About",
            list: [
              "On-the-spot topic assignment (no prior preparation needed)",
              "Choose your stance: For or Against",
              "Prepare PPT-based presentation within the given time",
              "Present to judges for evaluation",
            ],
          },
          {
            heading: "Timeline",
            list: [
              "📅 30th April",
              "⏰ 7:30 PM",
            ],
          },
        ],
      },
      "Day-3": {
        description: "Debate Round",
        subtitle: "Compete & Win",
        content: [
          {
            heading: "About",
            list: [
              "Selected participants from Round 2 compete",
              "Head-to-head debate format",
              "Judges evaluate argumentation quality",
            ],
          },
          {
            heading: "Timeline",
            list: [
              "📅 1st May",
              "⏰ 7:30 PM",
            ],
          },
        ],
      },
    },
  },
  // "Research-Carnival": {
  //   title: "Research Carnival",
  //   description: "Coming Soon",
  //   imgSrc: coverResearchCarnival,
  //   to: "/splevent/Research-Carnival",
  //   isOngoing: false,
  //   Upcoming: false,
  //   Categories : {
  //     Workshop: {
  //       description: "Coming Soon",
  //       image: "",
  //       subtitle: "Research Carnival",
  //       subdesc: "Coming Soon",
  //       link: {
  //         download: "Download the brochure",
  //         url: "",
  //         registerUrl: "",
  //       },
  //       content: [
  //         {
  //           heading: "About the Event",
  //           list: [
  //             "",
  //           ],
  //         },
  //         {
  //           heading: "Why Attend",
  //           list: [
  //             "",
  //           ],
  //         },
  //       ],
  //     },
  //     Highlights: {
  //       description: "Research-Review-Represent",
  //       subtitle: "",
  //       subdesc: "",
  //       content: [
  //         {
  //           heading: "Guest Speakers",
  //           list: [
  //             "",
  //           ],
  //         },
  //         {
  //           heading: "Engaging Competition",
  //           list: [
  //             "",
  //           ],
  //         },
  //       ],
  //     },
  //   },
  // },
  "Research-Summit": {
    title: "Research Summit",
    description: "An event with thrilling workshops and contests that brings together researchers, and students from diverse fields to discuss and learn about the latest trends and methodologies in research.",
    imgSrc: coverResearchSummit,
    to: "/splevent/Research-Summit",
    isOngoing: false,
    Upcoming: false,
    Categories :{
      2023 : {
        link: {
          text: "Download the brochure",
          
          url: "https://drive.google.com/uc?export=download&id=1VxZbF9uTAsngi5uYYSHNNHiKYPn4ilWy",
          registerUrl: "",
        },
        Workshop: {
        description: "View the details about the workshop",
        image: "/workshop.webp",
        subtitle: "Creativity in Research",
        subdesc: "By Prof. C. Balaji",
        
        content: [
          {
            heading: "About the Workshop",
            list: [
              "The Research Summit workshop will highlight the latest trends and methodologies in research, emphasizing the importance of fostering creativity and innovation. During this Workshop, our speaker will discuss various strategies to promote creative thinking in research, including collaboration, diversity of thought, and exploration of new ideas. The summit will conclude that creativity is a crucial element in research, enabling researchers to tackle complex problems and generate groundbreaking discoveries.",
            ],
          },
          {
            heading: "About Prof C Balaji",
            list: [
              "T.T. Narendran Chair professor, IIT Madras",
              "Over 28 years of experience in teaching and research",
              "Young faculty recognition award of IIT Madras (2007)",
              "Tamil Nadu scientist award (2010)",
              "Mid-career research award at IIT Madras (2015)",
              "Author of 13 books (2 books on teaching and research)",
            ],
          },
        ],
        },
        RRR: {
          description: "Research-Review-Represent",
          subtitle: "RRR (Research-Review-Represent)",
          subdesc:
            "Aimed at individuals who are interested in research but do not know how to proceed. This contest will help them get started on their research journey.",
          content: [
            {
              heading: "Methodology",
              list: [
                "Research, Review, and Represent (RRR) in the presentation format and submit to the RaSoR team",
                "The paper/presentation must comprise a summary of a minimum of 10 research papers of the chosen topic/subject",
              ],
            },
            {
              heading: "Presentation structure",
              list: [
                "Topic Title",
                "List of 10 papers identified based on the criteria",
                "Review of the abstract of each paper",
                "Review of Theory used / deployed in each paper",
                "Review of the Research Methodology used in each paper",
                "Representation of the summary of results in each paper",
                "Learnings & interpretation of the study",
                "Format Times New Roman Font Size - 12/ 20 (headings)",
                "Google slides Links to be shared /Maximum - Slides - 10 Nos.",
                "Last date of submission:- May 20th, 2023",
              ],
            },
            {
              heading: "Qualification & Selection:",
              list: [
                "A jury of eminent IIT professors will be scrutinizing the presentations and best presentations will be selected for the final round of presentations on the Competition day (28th May, 2023)",
                "Selected participants will get an opportunity to present on the Research Summit Competition",
                "Time allotted for the presentation – 7 min",
                "The 1st, 2nd and 3rd prizes are 3000 INR, 2000 INR and 1000 INR",
                "All participants will get certificates from Paradox / Research society",
              ],
            },
            {
              heading:
                "Theme for research: Application of AI in the contemporary world",
              list: [
                "Artificial Intelligence in Environmental Sustainability",
                "Artificial Intelligence in Pharma, Health and Biotechnology",
                "Artificial Intelligence in Education",
                "Artificial Intelligence in Social Sciences",
                "Artificial Intelligence in Finance",
              ],
            },
          ],
        },
        RPP: {
          description: "Research-Paper-Presentation",
          subtitle: "RPP (Research-Paper-Presentation)",
          subdesc:
            "Designed for individuals who have some expertise in the field of research. This contest will help them propel into the next stage of their research journey.",
          content: [
            {
              heading: "Methodology",
              list: [
                "The participant will choose a topic from the mentioned areas",
                "Research-Paper-Presentation (RPP) needs to submit the full research paper in MS Word / Google Doc format",
                "The presentation must comprise a summary of a minimum 10 Research papers of the chosen topic / subject",
              ],
            },
            {
              heading: "Paper Structure",
              list: [
                "Topic Title ",
                "Abstract",
                "Background & Introduction ",
                "Review of Literature",
                "Theoretical & Conceptual Framework ",
                "Research Methodology ",
                "Qualitative / Quantitative Analysis ",
                "Statistical Findings ",
                "Conclusion ",
                "Future Scope & Limitations ",
                "References ",
                "Format – Times New Roman – Font Size – 12/ 20 (headings)",
                "APA style – Title page, Abstract, Introduction, Methods, Results, Discussion, and References sections. ",
                "Figures and Tables / Appendix or Appendices.",
                "Last date of submission:- May 20th, 2023 – It shall be downloaded & saved as PDF at 11:59 hours. ",
              ],
            },
            {
              heading: "Qualification & Selection:",
              list: [
                "A jury of eminent IIT professors will be scrutinizing the presentations and best presentations will be selected for the final round of presentations on the Competition day (28th May, 2023)",
                "Selected participants will get an opportunity to present on the Research Summit Competition",
                "Time allotted for the presentation – 7 min",
                "The 1st, 2nd and 3rd prizes are 3000 INR, 2000 INR and 1000 INR",
                "All participants will get certificates from Paradox / Research society",
              ],
            },
            {
              heading:
                "Theme for research: Application of AI in the contemporary world",
              list: [
                "Artificial Intelligence in Environmental Sustainability",
                "Artificial Intelligence in Pharma, Health and Biotechnology",
                "Artificial Intelligence in Education",
                "Artificial Intelligence in Social Sciences",
                "Artificial Intelligence in Finance",
              ],
            },
          ],
        },
      },
      2024 : {
        Error: { subtitle : "! Failed To Fetch !"}
      },
      2025 : {
        link: {
          text: "Download the brochure",
          
          url: "https://iitmparadox.org/events/18",
          registerUrl: "https://iitmparadox.org/events/18",
        },
        Orientation : {
        description: "View the details about the Orientation to Summit",
        image: "",
        subtitle: "Orientation to Summit",
        subdesc: "",

        content: [
          {
            heading: "About the Orientation",
            list: [
              "Firstly all the participants will be provided a basic overview of the whole event flow and will be guided over what all they are provided with and what is expected out of it.",
            ],
          },
          {
            heading: "Timeline",
            list: [
              "Start Time - 7:00 Pm | 9 May",
              "End Time - 9:00 Pm | 9 May",
              "Location - Online "
            ],
          },
        ],
        },
        Sessions: {
          subtitle: "Guest Speaker Sessions",
          content: [
            {
              heading: "About the Sessions",
              list: [
                "The Guest Speaker Session at Research Summit – Paradox '25 features inspiring talks by leading researchers and experts.They’ll share their journey, insights, and lessons from real-world research.The session encourages students to pursue bold ideas with depth and clarity.It aligns with the theme Think Big and Dig Deep, setting an ambitious tone for the summit.",
              ],
            },
            {
              heading: "Timeline",
              list: [
                "Start Time - 6:00 Pm | 11 May",
                "End Time - 8:30 Pm | 30 Apr",
                "Location - Online "
              ],
            },
          ],
        },
        Submission: {
          subtitle: "Polish & Present",
          content: [
            {
              heading: "Description",
              list: [
                "Final Submission window will be opened. Then on the basis of few matrices like Relevance to the topic, abundance of Research paper inclusion, volume of content being submitted, etc the filtering will be done to ensure bare minimum quality of participants for final Presentation in the Paradox Event slot itself.",
              ],
            },
            {
              heading: "Timeline",
              list: [
                "Start Time - 12:00 Am | 12 May",
                "End Time - 11:30 Pm | 19 May",
                "Location - Online "
              ],
            },
          ],
        },
        Finals: {
          subtitle: "The Expert Exchange",
          content: [
            {
              heading: "Description",
              list: [
                "This session will aim in boosting overall knowledge by giving a wide spectrum of knowledge related to Research and associated perks that comes along with it. This also gives the participants a window to look at what their future can hold and get a chance to directly interact with the guest itself. This also aims to boost their morale and ultimately guide them towards the right direction. 10* students with the best review papers will be selected as the winners of the previous stage. They will now be allowed to present their final submission in the Paradox in front of esteemed Guests (Professors / Industrial Experts / Scholars). Out of 10 there will be 3 winners who’s gonna win a cash prize of 7,000, 4,000 and 3,000 respectively. Other 7 participants would be getting goodies etc.",
              ],
            },
            {
              heading: "Timeline",
              list: [
                "Start Time - 2:00 Pm | 5 June",
                "End Time - 5:00 Pm | 5 June",
                "Location - ICSR Building , IIT Madras , Chennai "
              ],
            },
          ],
        },
      },
    }
  },
  
  "Lumen-Saga": {
    title: "Lumen Saga",
    description: "Lumen saga is a week-long research oriented event aiming to empower beginners to embark on their research journey.",
    imgSrc: coverLumenSaga,
    to: "/splevent/Lumen-Saga",
    isOngoing: false,
    Upcoming: false,
    Categories: {
      Workshop: {
      description: "View the details about the workshop",
      image: "/LUMEN SAGA_maineventposter.png",
      subtitle: "Lumen Saga",
      subdesc: "1st Feb - 9th Feb , 2025",
      link: {
        download: "Download the brochure",
        url: "https://drive.google.com/uc?export=download&id=15Sh53vfQmhEHlJCdoGfVy1IR50-e8Put",
        registerUrl: "https://forms.gle/18FqbK12UVVJqFDJ6",
      },
      content: [
        {
          heading: "About the Event",
          list: [
            "Lumen Saga is a week-long research-oriented event aiming to empower beginners to embark on their research journey. It features renowned speakers, engaging activities, and a competition to foster critical thinking and innovation.",
          ],
        },
        {
          heading: "Why Attend",
          list: [
            "Learn directly from accomplished researchers and industry experts.",
            "Participate in interactive sessions and competitions with exciting prizes.",
            "Network with like-minded individuals passionate about research.",
          ],
        },
      ],
      },
      Highlights: {
        description: "Research-Review-Represent",
        subtitle: "Event Highlights",
        subdesc: "",
        content: [
          {
            heading: "Guest Speakers",
            list: [
              "1st February: Sabyasachi Mukhopadhyay - Talk on How to Write a Good Research Paper.",
              "2nd February: Dr. Harsh Anand - Talk on Demands of Good Research and How AI is Shaping It.",
              "3rd–7th February: Engaging Research Article writing competition.",
              "8th February: Ms. Sneha Singh - Talk on Exploring the Research Opportunities",
              "9th February: Q&A Session with a Student Researcher.",
            ],
          },
          {
            heading: "Engaging Competition",
            list: [
              "Dates: 3rd – 7th February",
              "Activity: Write a short research article based on the guest sessions. Post your entry on LinkedIn or submit via a provided form.",
              "Prizes: Certificates and Amazon vouchers for winners.",
            ],
          },
        ],
      },
    }
  },
};


