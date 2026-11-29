"use client";

import { useEffect } from "react";
import EventHead from "@/components/Eventheadsection/EventHead";
import ReactMarkdown from "react-markdown";

const AboutUs = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const aboutUsData = {
    vision: `Inspired by Srinivasa Ramanujan’s dedication to research, the Ramanujan Society of Research (RaSoR) at IIT Madras BS envisions building a dynamic community of students who are well-equipped, motivated, and passionate about research across various domains. Our goal is to cultivate an environment where students not only recognize the importance of research but also have the necessary resources and mentorship to navigate their journey effectively.\n\n We strive to foster awareness about research through interactive seminars, expert-led discussions, and collaborative initiatives, ensuring that students are exposed to both academic and industry perspectives. By bridging the gap between curiosity and expertise, we aim to make research more accessible and engaging for all, regardless of their prior experience.\n\n Through structured guidance, networking opportunities, and knowledge-sharing platforms, RaSoR seeks to empower students with the skills, insights, and confidence needed to contribute meaningfully to the world of research. Our vision is to inspire the next generation of scholars to ask bold questions, seek innovative solutions, and drive impactful discoveries—just as Ramanujan did.`,

    "how-we-do": `RaSoR, the Ramanujan Society of Research at IIT Madras BS, carries out its mission through a variety of activities and initiatives designed to support and inspire students in their research journey.\n\nThe society organizes workshops and seminars to teach research skills and methods in an easy-to-understand way. These events often feature guest speakers, including professors and industry experts, who share their knowledge and experiences. RaSoR also creates educational content to help students learn about research basics, tools, and strategies.\n\nTo foster collaboration and networking, RaSoR builds a community of like-minded students who are passionate about research. Members can join different teams within the society, such as research, events, or content creation, based on their interests. This allows students to actively contribute while developing their skills.\n\nTo keep the community informed and engaged, RaSoR maintains an active presence on LinkedIn, sharing updates, research articles, and event information through a regular newsletter, 'The RaSoR Digest' with around 1000+ followers on LinkedIn and 600+ subscribers.\n\nOne of RaSoR’s major initiatives is the annual Research Summit. This event provides a platform for students to connect with experts. The society also supports members throughout their research process by offering guidance on finding topics, writing papers, and presenting findings.`,

    "society's-structure": `The Ramanujan Society of Research (RaSoR) at IIT Madras BS is organized to promote research, collaboration, and academic growth through a well-defined leadership structure and specialized teams:\n\n**Leadership:** The society is led by student officers, including a Secretary and a Deputy Secretary, who oversee the overall operations, strategy, and day-to-day activities of the society.\n\n**Group Structure:** RaSoR operates through specialized teams, each managed by designated coordinators responsible for specific functions. These teams work cohesively to achieve the society’s goals.\n\n**Membership:** RaSoR is open to all IIT Madras BS students, with an emphasis on fostering active student engagement in research activities.\n\n**Faculty Involvement:** While primarily student-led, RaSoR benefits from the mentorship and guidance of faculty advisors who provide academic expertise and strategic direction.\n\n**Our Diverse Teams and Their Functions:**\n- **Research & Development Team:** Responsible for creating research articles across various fields.\n- **Content Team:** Ensures research articles are polished and accessible.\n- **Web Development Team:** Maintains RaSoR’s official website and assists with technical needs.\n- **PR & Event Management Team:** Organizes events and connects with external experts.\n- **Design Team:** Handles all visual and promotional materials for RaSoR.`,

    "benefit-of-joining": `Joining RaSoR, the student research society at IIT Madras BS, offers many benefits for students. RaSoR helps students develop important research skills and explore their academic interests.\n\nMembers learn how to conduct proper research, get guidance from experienced mentors, and understand different research methods. This knowledge helps build a strong academic profile, improving chances for higher education and attractive job opportunities.\n\nRaSoR provides networking opportunities, allowing students to connect with like-minded peers, professors, and experts in various fields. The society organizes workshops, seminars, and an annual Research Summit, giving members exposure to new ideas and current trends in research.\n\nParticipation in RaSoR enhances problem-solving abilities, boosts academic confidence, and allows exploration of diverse research areas. Students can join different teams within the society, such as RnD, Event Management, content creation, WebDev, PR and Outreach, or Design based on their interests.\n\nBy fostering a culture of curiosity and innovation, RaSoR prepares students for future academic and professional challenges. It offers a supportive community that encourages growth, learning, and the pursuit of knowledge across various fields of study.`,
  };

  return (
    <div className="w-full overflow-x-hidden">
      <EventHead eventname={"society's message"} />

      <div className="py-10">
        {/* Vision Section */}
        <div
          id="Vision"
          className="px-4 md:px-16 lg:px-22 flex flex-col lg:flex-row gap-8 items-center"
        >
          <div className="lg:w-[55%] flex flex-col ">
            <div className="flex justify-center mb-6">
              <span className="bg-[#861c1d] py-2 px-6 md:px-10 text-2xl md:text-3xl text-white text-center">
                OUR VISION
              </span>
            </div>
            <div className="text-lg sm:text-xl text-justify leading-relaxed flex-grow space-y-4">
              <ReactMarkdown>{aboutUsData.vision}</ReactMarkdown>
            </div>
          </div>
          <div className="lg:w-[45%] flex items-center">
            <img
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/A04474D3-0600-43E5-826F-FD740643D73C_1_201_a-NJ3rY8Z5I808w1ebeTwMiweOzG5b9Z.jpeg"
              alt="Ramanujan Memorial"
              className="w-full h-auto object-cover rounded-lg"
            />
          </div>
        </div>
        {/* How We Do Section */}
        <div className="px-8 md:px-20 lg:px-32 my-36">
          <div className="bg-[#861c1d] rounded-xl md:rounded-[48px] p-8 relative overflow-hidden">
            <div className="absolute top-[-100px] right-[-100px] w-[300px] h-[300px] rounded-full bg-[#dfa43a] opacity-10"></div>
            <div className="absolute bottom-[-50px] left-[-50px] w-[200px] h-[200px] rounded-full bg-[#dfa43a] opacity-10"></div>
            <h2 className="text-2xl md:text-4xl font-medium mb-6 text-white text-center relative z-10">
              HOW WE DO?
            </h2>
            <div className="text-lg text-white text-justify leading-relaxed relative z-10 space-y-4">
              <ReactMarkdown>{aboutUsData["how-we-do"]}</ReactMarkdown>
            </div>
          </div>
        </div>
        {/* Society's Structure Section */}
        <div className="bg-[#D9D9D9] pt-16">
          <div
            className="px-8 lg:px-16 bg-[url('/raman-nobg.svg')] bg-center bg-cover py-16 w-full"
            id="Society's-Structure"
          >
            <div className="flex justify-center items-start">
              <span className="py-2 px-6 md:px-10 border-2 text-xl md:text-3xl font-medium border-[#dfa43a] text-center">
                SOCIETY&apos;S STRUCTURE
              </span>
            </div>
            <div className="pt-5 pb-10 text-lg text-justify leading-relaxed space-y-4">
              <ReactMarkdown>
                {aboutUsData["society's-structure"]}
              </ReactMarkdown>
            </div>
          </div>
        </div>
        {/* Benefits Section */}
        <div className="px-8 md:px-20 lg:px-32 mt-16">
          <div className="flex justify-center items-start">
            <span className="py-2 px-6 md:px-10 border-2 text-xl md:text-3xl font-medium border-[#dfa43a] text-center">
              BENEFITS OF JOINING US
            </span>
          </div>
          <div className="pt-5 pb-10 text-lg text-justify leading-relaxed space-y-4">
            <ReactMarkdown>{aboutUsData["benefit-of-joining"]}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
