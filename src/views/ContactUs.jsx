"use client";

import React, { useState, useEffect } from "react";
import { FaLinkedin, FaYoutube, FaInstagram } from "react-icons/fa";
import { MdEmail, MdSend } from "react-icons/md";
import Watermark from "../components/Watermark/Watermark";
import EventHead from "@/components/Eventheadsection/EventHead";

export default function ContactUs() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    queryType: "",
    message: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
  
      if (response.ok) {
        alert('Your message has been sent successfully!');
        setFormData({
          name: '',
          email: '',
          queryType: '',
          message: '',
        });
      } else {
        const error = await response.json();
        alert(`Failed to send message: ${error.message}`);
      }
    } catch (err) {
      console.error('Error:', err);
      alert('An error occurred while sending the message. Please try again.');
    }
  };
  

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  return (
    <div className="w-full overflow-x-hidden min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50">
      {/* <div>
        <Watermark message="contact us" />
        <div className='flex justify-center items-center py-10 border-b-2 border-[#861e1d]'>
          <h1 className='text-4xl font-medium text-center px-4'>CONTACT US</h1>
        </div>
      </div> */}
      <EventHead eventname={"contact us"} />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Contact Form Section */}
          {/* <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="p-4 sm:p-8 md:p-12">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Send us a Message</h2>
              
              <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-6">
                <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
                  <div className="space-y-2">
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                      Your Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#DFA43A] focus:border-[#DFA43A] transition-all duration-200 bg-gray-50"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#DFA43A] focus:border-[#DFA43A] transition-all duration-200 bg-gray-50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="queryType" className="block text-sm font-medium text-gray-700">
                    Query Type
                  </label>
                  <select
                    id="queryType"
                    name="queryType"
                    value={formData.queryType}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#DFA43A] focus:border-[#DFA43A] transition-all duration-200 bg-gray-50"
                  >
                    <option value="">Choose an Option</option>
                    <option value="collaboration">Collaboration Request</option>
                    <option value="grievance">Student Grievance</option>
                    <option value="feedback">Feedback and Ideas</option>
                    <option value="others">Others</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    placeholder="Type your message here..."
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={5}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#DFA43A] focus:border-[#DFA43A] transition-all duration-200 bg-gray-50 resize-none"
                  />
                </div>

                <div className="flex justify-center pt-6">
                  <button 
                    type="submit" 
                    className="px-6 sm:px-8 py-4 bg-[#861e1d] text-white font-semibold rounded-lg 
                             transition-all duration-200 hover:bg-[#962725] hover:shadow-lg
                             focus:ring-4 focus:ring-[#861e1d]/50 active:transform active:scale-95
                             flex items-center gap-2 w-full sm:w-auto justify-center"
                  >
                    <span>Send Message</span>
                    <MdSend className="text-xl" />
                  </button>
                </div>
              </form>
            </div>
          </div> */}

          {/* Contact Cards Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Email Card */}
            <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 flex flex-col items-center text-center hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-[#861e1d]/10 rounded-full flex items-center justify-center mb-4">
                <MdEmail className="text-3xl text-[#861e1d]" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Email Us</h3>
              <p className="text-gray-600 mb-4">Drop us a line anytime</p>
              <a 
                href="mailto:research.society@study.iitm.ac.in" 
                className="text-[#861e1d] hover:underline break-all px-2"
              >
                research.society@study.iitm.ac.in
              </a>
            </div>

            {/* Social Media Card */}
            <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 flex flex-col items-center text-center hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-[#DFA43A]/10 rounded-full flex items-center justify-center mb-4">
                <FaInstagram className="text-3xl text-[#DFA43A]" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Social Media</h3>
              <p className="text-gray-600 mb-4">Follow us and stay updated</p>
              <div className="flex gap-6">
                <a 
                  href="https://www.linkedin.com/company/rasor-iitm" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="transform transition-transform hover:scale-110"
                >
                  <FaLinkedin className="text-3xl text-[#0077b5]" />
                </a>
                <a 
                  href="https://www.youtube.com/@rasor_iitm" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="transform transition-transform hover:scale-110"
                >
                  <FaYoutube className="text-3xl text-[#ff0000]" />
                </a>
                <a 
                  href="https://www.instagram.com/rasor_iitm/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="transform transition-transform hover:scale-110"
                >
                  <FaInstagram className="text-3xl text-[#e4405f]" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}







