import _algorithmicImg from "./Assets/Blogs/algorithmic.png";
import _cybersecurityImg from "./Assets/Blogs/cybersecurity.png";
import _llmImg from "./Assets/Blogs/Introduction to LLMs.jpg";
import _agricultureImg from "./Assets/Blogs/agriculture.png";
import _energyImg from "./Assets/Blogs/energy.png";
import _secureDataImage from "./Assets/Blogs/securedata.png";
import _attentionImage from "./Assets/Blogs/Attention_Aspiring_Data_Scientists.webp";
import _nanoImage from "./Assets/Blogs/nano.png";
import _deepseekImage from "./Assets/Blogs/Deepseek.png";

const unwrap = (img) => (typeof img === "string" ? img : img?.src || "");
const algorithmicImg = unwrap(_algorithmicImg);
const cybersecurityImg = unwrap(_cybersecurityImg);
const llmImg = unwrap(_llmImg);
const agricultureImg = unwrap(_agricultureImg);
const energyImg = unwrap(_energyImg);
const secureDataImage = unwrap(_secureDataImage);
const attentionImage = unwrap(_attentionImage);
const nanoImage = unwrap(_nanoImage);
const deepseekImage = unwrap(_deepseekImage);

export const publicationsData = [
  {
    id: 1,
    shortTitle: "Algorithmic Cybersecurity",
    title:
      "Algorithmic Cybersecurity: The Use of Algorithms and AI in Enhancing Digital Security",
    authors: "Aditya Kumar",
    editor: null,
    image: algorithmicImg,
    summary:
      "How algorithms and AI are being used to detect threats, spot anomalies and automate defence, making digital systems harder to break into.",
    link: "https://drive.google.com/file/d/1tbtLjsIbjGy4IBtw6PcKTuwP6WTqHL0o/view?usp=drive_link",
  },
  {
    id: 2,
    title: "Cybersecurity Methodologies",
    authors: "Abhiram Vartak",
    editor: null,
    image: cybersecurityImg,
    summary:
      "An overview of the core methodologies used to secure systems, from risk assessment and threat modelling to testing and incident response.",
    link: "https://drive.google.com/file/d/1yOmzOE3NDbZT8-9Jd-Q3PmuLP-XpKPYt/view?usp=drive_link",
  },
  {
    id: 3,
    title: "Large Language Models (LLMs)",
    authors: "Jishnu Jayaprakash, Siddhesh Thorat",
    editor: null,
    image: llmImg,
    summary:
      "An introduction to Large Language Models: how they are built and trained, what they can do today, and where their limits still lie.",
    link: "https://drive.google.com/file/d/1zXWlCoZYU1aL_EAYjcwPDCn5RREIdTkI/view?usp=drive_link",
  },
  {
    id: 4,
    title: "The Journey of Sustainable Agriculture",
    authors: "Chahak Adwani, Prince Kumar",
    editor: null,
    image: agricultureImg,
    summary:
      "Traces the history of sustainable agriculture through key case studies of practices that balance productivity with care for the environment.",
    link: "https://drive.google.com/file/d/15TrzzjnVMTgS44DQe20AK2sQJbHjTsFh/view?usp=drive_link",
  },
  {
    id: 5,
    shortTitle: "Energy & Innovation (Part 1)",
    title:
      "Energy & Innovation: The Twin Pillars of Agricultural Progress Pt. 1",
    authors: "Aditya Kumar, Umesh Kannan",
    editor: null,
    image: energyImg,
    summary:
      "Part one of a two-part series on how energy and innovation work together to drive progress in agriculture.",
    link: "https://drive.google.com/file/d/1qh-GB1bkUn-MxPUplTqnIazyvNxbR1cR/view?usp=drive_link",
  },
  {
    id: 6,
    shortTitle: "Energy & Innovation (Part 2)",
    title:
      "Energy & Innovation: The Twin Pillars of Agricultural Progress Pt. 2",
    authors: "Aditya Kumar, Umesh Kannan",
    editor: null,
    image: energyImg,
    summary:
      "Part two of the series, continuing the look at how energy and innovation shape the future of agricultural progress.",
    link: "https://drive.google.com/file/d/1RiHpGVk5W68IDxlf-wo1qAN55hBJTXdk/view?usp=drive_link",
  },
  {
    id: 7,
    shortTitle: "Go To Statement Considered Harmful",
    title: "Go To Statement Considered Harmful: A Technical Analysis",
    authors: "Abheek Soni, Rohit Kumar, Sai Nikhil Vukka",
    editor: "Prakhar Arora",
    image: secureDataImage,
    summary:
      "A technical analysis of Dijkstra's famous 1968 letter against the goto statement and its lasting influence on structured programming.",
    link: "https://drive.google.com/file/d/1_4pY-PwW85OlZFeT93n90h9NEjOrqhTq/view?usp=drive_link",
  },
  {
    id: 8,
    shortTitle: "The Relational Model of Data",
    title:
      "The Relational Model of Data: Core Concepts, Impact, and Evolution",
    authors:
      "Shahid Ansari, Rohan Sharma, Jishnu Teja Dandamudi, Annanya Tiwari, Chahak Adwani, Anannya Deotare, Prince Kumar, Varun Reddy",
    editor: "Prakhar Arora",
    image: attentionImage,
    summary:
      "Breaks down Codd's relational model of data: its core concepts, its impact on databases, and how it has evolved since.",
    link: "https://drive.google.com/file/d/12Y8F6IwM2t0ksBuriy2MyWyf2d-Vp8N8/view?usp=drive_link",
  },
  {
    id: 9,
    title: "Dijkstra's Algorithm",
    authors:
      "Adrija Chakrabarty, Abhiram Vartak, Maanya Mahesh, Sai Nikhil Vukka, Yogesh Kumar Gupta, Abhijit Sugathan",
    editor: "Prakhar Arora",
    image: nanoImage,
    summary:
      "A walkthrough of Dijkstra's shortest-path algorithm: how it works step by step, its complexity, and where it is used in practice.",
    link: "https://drive.google.com/file/d/1PCyHOPatWcKniOTquF-Qg1S8-tklN-EI/view?usp=drive_link",
  },
  {
    id: 10,
    title: "Communicating Sequential Processes",
    authors:
      "Shahid Ansari, Jishnu Teja Dandamudi, Annanya Tiwari, Chahak, Anannya Deotare, Abhiram Vartak, Yogesh Kumar Gupta, Rohan Sharma",
    editor: "Prakhar Arora",
    image: deepseekImage,
    summary:
      "An exploration of Hoare's Communicating Sequential Processes, a formal model for describing how concurrent processes interact.",
    link: "https://drive.google.com/file/d/1H7McA9u2fOjUIWIvdzajxqC2aKtj0V6b/view?usp=drive_link",
  },
  {
    id: 11,
    title: "Random Forest",
    authors:
      "Chahak Adwani, Jishnu Teja Dandamudi, Abhiram Vartak, Annanya Deotare, Annanya Tiwari, Hariom Sharma, Varun Reddy, Shahid Ansari, Maanya Shaiva",
    editor: "Prakhar Arora",
    image: attentionImage,
    summary:
      "Explains the Random Forest algorithm: how an ensemble of decision trees makes predictions, and why it works so well in practice.",
    link: "https://drive.google.com/file/d/1Jf5uVBBLkXDuluVYceF_iB2Yw942aIiY/view?usp=drive_link",
  },
];