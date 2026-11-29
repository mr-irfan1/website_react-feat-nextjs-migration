"use client";

import React from "react";
import Watermark from "../components/Watermark/Watermark";
import Member from "../components/Member/Member";
import Secretary from "../components/Secretary/Secretary";
import Deputy from "../components/Deputy/Deputy";
import EventHead from "@/components/Eventheadsection/EventHead";
import { useEffect } from "react";
import coreTeam from "../data/teams";

// Photos live in public/new_team/, matched to each person's actual uploaded file.
const dataP = [
  {
    name: 'Prakhar Arora',
    image: '/new_team/Prakhar_Arora.png',
    title: 'Secretary',
    email: '22f3000671@ds.study.iitm.ac.in',
    linkedIn: 'https://www.linkedin.com/in/prakhar-arora-'
  },
  {
    name: 'Abheek Soni',
    image: '/new_team/Abheek_Soni.png',
    title: 'Deputy Secretary',
    email: '25f2001087@ds.study.iitm.ac.in',
    linkedIn: 'https://www.linkedin.com/in/abheek-soni-360b44383'
  }
]

const coordinators = [
  {
    name: 'Jasmitha Kancharlapalli',
    image: '/new_team/Jasmitha_Kancharlapalli.jpg',
    title: 'Coordinator',
    department1: 'PR and Outreach',
    department2: '',
    mail: '23f2004958@ds.study.iitm.ac.in',
    linkedIn: 'https://www.linkedin.com/in/jasmitha-kanc'
  },
  {
    name: 'Prakhar Mishra',
    image: '/new_team/Prakhar_Mishra.png',
    title: 'Coordinator',
    department1: 'WebOps',
    department2: '',
    mail: '23f3003329@ds.study.iitm.ac.in',
    linkedIn: 'http://www.linkedin.com/in/prakhar-m-a7084b2a9'
  },
  {
    name: 'Sai Nikhil Vukka',
    image: '/new_team/Sai_Nikhil_Vukka.jpeg',
    title: 'Coordinator',
    department1: 'Research Connect',
    department2: '',
    mail: '25f2005507@ds.study.iitm.ac.in',
    linkedIn: 'https://www.linkedin.com/in/sai-nikhil-vukka-iitm'
  }
]

const Team = () => {
  useEffect(() => {
    window.scrollTo(0, 0); // Scroll to the top when the component mounts
  }, []);
  return (
    <div className="w-full overflow-x-hidden">
      {/* <div>
        <Watermark message="our team" />
        <h1 className="text-2xl font-bold text-center py-8 uppercase">
          our team
        </h1>
      </div> */}
      <EventHead eventname={"our team"}/>


      {/* <hr className="border-[0.5px] border-[#861D1D]" /> */}

      <div className="py-8 flex flex-col md:flex-row items-center justify-evenly">
        <Secretary data={dataP} />
        <Deputy data={dataP} />
      </div>

      <hr className="border-[0.5px] border-[#DFA43A]" />

      <div id={"Cordinators"}>
        <div className="p-4 md:p-8 flex flex-col items-center">
          <h1 className="p-4 my-4 mb-8 md:mb-16 border-2 border-[#DFA43A] inline-block uppercase text-[18px] tracking-[5px] md:tracking-[10px] font-extralight">
            Co-ordinators
          </h1>
          <div className="flex md:flex-wrap flex-col md:flex-row items-center justify-center gap-8 gap-x-5 md:gap-24">
            {coordinators.map((member, key) => (
              <Member key={key} name={member.name} avatar={member.image} department1={member.department1} department2={member.department2} linkedIn={member.linkedIn} mail={member.mail} />
            ))}
          </div>
        </div>
      </div>

      <hr className="border-[0.5px] border-[#DFA43A]" />

      <div>
        <div className="p-4 md:p-8 flex flex-col items-center">
          <h1 className="p-4 my-4 mb-8 md:mb-16 border-2 border-[#DFA43A] inline-block uppercase text-[18px] tracking-[5px] md:tracking-[10px] font-extralight">
            core team
          </h1>
          <div className="flex md:flex-wrap flex-col md:flex-row items-center justify-center gap-8 gap-x-5 md:gap-24">
            {coreTeam.map((member, key) => (
              <Member key={key} name={member.name} avatar={member.avatar} linkedIn={member.linkedIn} mail={member.mail} department={member.department} />
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};

export default Team;
