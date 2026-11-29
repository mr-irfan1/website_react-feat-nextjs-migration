"use client";

import { useState } from "react";
import MessageDialogBox from "../Messagedialogbox/MessageDialogBox";

const mockArticles = [
  {
    id: 1,
    title: "Algorithmic Cybersecurity: The Use of Algorithms and AI in Enhancing Digital Security",
    authors: "Aditya Kumar",
    editor: null,
    link: "https://drive.google.com/file/d/1tbtLjsIbjGy4IBtw6PcKTuwP6WTqHL0o/view?usp=drive_link",
  },
  {
    id: 2,
    title: "Cybersecurity Methodologies",
    authors: "Abhiram Vartak",
    editor: null,
    link: "https://drive.google.com/file/d/1yOmzOE3NDbZT8-9Jd-Q3PmuLP-XpKPYt/view?usp=drive_link",
  },
  {
    id: 3,
    title: "Large Language Models (LLMs)",
    authors: "Jishnu Jayaprakash, Siddhesh Thorat",
    editor: null,
    link: "https://drive.google.com/file/d/1zXWlCoZYU1aL_EAYjcwPDCn5RREIdTkI/view?usp=drive_link",
  },
  {
    id: 4,
    title: "The Journey of Sustainable Agriculture",
    authors: "Chahak Adwani, Prince Kumar",
    editor: null,
    link: "https://drive.google.com/file/d/15TrzzjnVMTgS44DQe20AK2sQJbHjTsFh/view?usp=drive_link",
  },
  {
    id: 5,
    title: "Energy & Innovation: The Twin Pillars of Agricultural Progress Pt. 1",
    authors: "Aditya Kumar, Umesh Kannan",
    editor: null,
    link: "https://drive.google.com/file/d/1qh-GB1bkUn-MxPUplTqnIazyvNxbR1cR/view?usp=drive_link",
  },
  {
    id: 6,
    title: "Energy & Innovation: The Twin Pillars of Agricultural Progress Pt. 2",
    authors: "Aditya Kumar, Umesh Kannan",
    editor: null,
    link: "https://drive.google.com/file/d/1RiHpGVk5W68IDxlf-wo1qAN55hBJTXdk/view?usp=drive_link",
  },
  {
    id: 7,
    title: "Go To Statement Considered Harmful: A Technical Analysis",
    authors: "Abheek Soni, Rohit Kumar, Sai Nikhil Vukka",
    editor: "Prakhar Arora",
    link: "https://drive.google.com/file/d/1_4pY-PwW85OlZFeT93n90h9NEjOrqhTq/view?usp=drive_link",
  },
  {
    id: 8,
    title: "The Relational Model of Data: Core Concepts, Impact, and Evolution",
    authors: "Shahid Ansari, Rohan Sharma, Jishnu Teja Dandamudi, Annanya Tiwari, Chahak Adwani, Anannya Deotare, Prince Kumar, Varun Reddy",
    editor: "Prakhar Arora",
    link: "https://drive.google.com/file/d/12Y8F6IwM2t0ksBuriy2MyWyf2d-Vp8N8/view?usp=drive_link",
  },
  {
    id: 9,
    title: "Dijkstra's Algorithm",
    authors: "Adrija Chakrabarty, Abhiram Vartak, Maanya Mahesh, Sai Nikhil Vukka, Yogesh Kumar Gupta, Abhijit Sugathan",
    editor: "Prakhar Arora",
    link: "https://drive.google.com/file/d/1PCyHOPatWcKniOTquF-Qg1S8-tklN-EI/view?usp=drive_link",
  },
  {
    id: 10,
    title: "Communicating Sequential Processes",
    authors: "Shahid Ansari, Jishnu Teja Dandamudi, Annanya Tiwari, Chahak, Anannya Deotare, Abhiram Vartak, Yogesh Kumar Gupta, Rohan Sharma",
    editor: "Prakhar Arora",
    link: "https://drive.google.com/file/d/1H7McA9u2fOjUIWIvdzajxqC2aKtj0V6b/view?usp=drive_link",
  },
  {
    id: 11,
    title: "Random Forest",
    authors: "Chahak Adwani, Jishnu Teja Dandamudi, Abhiram Vartak, Annanya Deotare, Annanya Tiwari, Hariom Sharma, Varun Reddy, Shahid Ansari, Maanya Shaiva",
    editor: "Prakhar Arora",
    link: "https://drive.google.com/file/d/1Jf5uVBBLkXDuluVYceF_iB2Yw942aIiY/view?usp=drive_link",
  },
]

const Latest = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedArticle, setSelectedArticle] = useState(null)

  const handleArticleClick = (article) => {
    setSelectedArticle(article)
    setIsOpen(true)
  }

  return (
    <div className="w-full bg-[#F5F5F5] py-8 md:py-16 px-4 md:px-[40px]">
      <h1 className="text-2xl md:text-4xl font-normal text-black mb-10 ml-4">LATEST @RASOR</h1>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Articles Section (2/3 width) */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-lg p-6 shadow-md border-l-4 border-[#DFA43A]">
            <h2 className="text-lg font-bold text-[#861D1D] mb-6">Articles</h2>
            <div className="space-y-3 h-[400px] overflow-y-auto">
              {mockArticles.map((article) => (
                <div
                  key={article.id}
                  onClick={() => handleArticleClick(article)}
                  className="text-sm text-[#4F4F4F] hover:text-[#861D1D] cursor-pointer hover:font-semibold transition-all border-b pb-3 last:border-b-0"
                >
                  • {article.title}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Dialog Box for Article */}
      <MessageDialogBox
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        heading={selectedArticle ? selectedArticle.title : ""}
        authors={selectedArticle ? selectedArticle.authors : ""}
        editor={selectedArticle ? selectedArticle.editor : null}
        downloadLink={selectedArticle ? selectedArticle.link : ""}
      />
    </div>
  )
}

export default Latest
