import _image1 from "./Assets/LumenSaga/LumenSagaSp1.jpg";
import _image2 from "./Assets/LumenSaga/LumenSagaSp2.jpg";
import _image3 from "./Assets/FiresideChat/nitin.jpg";

const unwrap = (img) => (typeof img === "string" ? img : img?.src || "");
const image1 = unwrap(_image1);
const image2 = unwrap(_image2);
const image3 = unwrap(_image3);

export const RecentEventData = [
    {
        title: "Lumen Saga: Expert Session 1",
        description: "Join Sabyasachi Mukhopadhyay, Ph.D. Research Scholar from IIT Kharagpur, as he shares expert insights on crafting impactful research papers. Gain practical tips, refine your writing skills, and take your research to the next level!",
        image: image1,
        isYt: true ,
        link: "https://www.youtube.com/watch?v=eVRc6aYumi8",
    },
    {
        title: "Lumen Saga: Expert Session 2",
        description: "Join us for an insightful and engaging talk by Dr. Harsh Anand on the topic 'Demands of Good Research and How Research Has Been Impacted by AI.",
        image: image2,
        isYt: true ,
        link: "https://www.youtube.com/watch?v=yC3LfEEEqek",
    },
    {
        title: "How to Secure Research Internship at IITs",
        description: "Mr. Nitin Kushwaha is a distinguished Project Associate at MIRL RBCDSAI, IIT Madras, specialising in Deep Learning and Computer Vision. Gain insights into his experiences and learn How to Secure Research Opportunities at IITs.",
        image: image3,
        isYt: true ,
        link: "https://www.youtube.com/watch?v=MxJv7qAYC_g",
    }
]