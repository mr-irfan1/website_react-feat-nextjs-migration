"use client";

import React, { useState, useEffect } from "react";
import Watermark from "../components/Watermark/Watermark";
import EventHead from '@/components/Eventheadsection/EventHead';
export default function JoinUs() {
  useEffect(() => {
    window.scrollTo(0, 0); // Scroll to the top when the component mounts
  }, []);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    department: '',
    levelInDegree: '',
    whyJoin: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  return (
    <div className="w-full overflow-x-hidden min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      {/* <div>
        <Watermark message="join us"/>
        <div className='flex justify-center items-center py-10 border-b-2 border-[#861e1d]'>
          <h1 className='text-4xl font-medium text-center px-4'>JOIN US</h1>
        </div>
      </div> */}
      <EventHead eventname={"join us"}/>
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Become Part of RaSoR</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto px-4">
              Join our community of innovators and problem-solvers. We're looking for passionate individuals ready to make an impact.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="bg-[#861e1d] px-4 sm:px-8 py-6">
              <h3 className="text-xl font-semibold text-white">Application Form</h3>
              <p className="text-red-100 mt-1">Fill in your details below</p>
            </div>

            {/* <div className="p-4 sm:p-10">
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid md:grid-cols-2 gap-6 sm:gap-10">
                  <div className="space-y-2">
                    <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                      Full Name
                    </label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      placeholder="Enter your full name"
                      value={formData.fullName}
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

                <div className="grid md:grid-cols-2 gap-6 sm:gap-10">
                  <div className="space-y-2">
                    <label htmlFor="department" className="block text-sm font-medium text-gray-700">
                      Department
                    </label>
                    <select
                      id="department"
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#DFA43A] focus:border-[#DFA43A] transition-all duration-200 bg-gray-50"
                    >
                      <option value="">Select your department</option>
                      <option value="Data Science">Data Science</option>
                      <option value="Electronics Systems">Electronics Systems</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="levelInDegree" className="block text-sm font-medium text-gray-700">
                      Level in Degree
                    </label>
                    <select
                      id="levelInDegree"
                      name="levelInDegree"
                      value={formData.levelInDegree}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#DFA43A] focus:border-[#DFA43A] transition-all duration-200 bg-gray-50"
                    >
                      <option value="">Select your level</option>
                      <option value="Foundation">Foundation</option>
                      <option value="Diploma">Diploma</option>
                      <option value="Degree(BSc.)">Degree(BSc.)</option>
                      <option value="Degree(BS)">Degree(BS)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="whyJoin" className="block text-sm font-medium text-gray-700">
                    Why do you want to be a part of RaSoR?
                  </label>
                  <textarea
                    id="whyJoin"
                    name="whyJoin"
                    placeholder="Share your motivation to join RaSoR..."
                    value={formData.whyJoin}
                    onChange={handleChange}
                    required
                    rows={5}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#DFA43A] focus:border-[#DFA43A] transition-all duration-200 bg-gray-50 resize-none"
                  />
                </div>

                <div className="flex justify-center pt-6">
                  <button 
                    type="submit" 
                    className="px-8 sm:px-12 py-4 bg-gradient-to-r from-[#DFA43A] to-[#e4b55c] text-black font-bold rounded-lg 
                             transition-all duration-200 hover:shadow-lg hover:from-[#e4b55c] hover:to-[#DFA43A] 
                             focus:ring-4 focus:ring-[#DFA43A]/50 active:transform active:scale-95"
                  >
                    Submit Application
                  </button>
                </div>
              </form>
            </div> */}
            <div className="absolute inset-0 bg-white/70 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
          <h3 className="text-2xl font-bold text-gray-800">
            We're not recruiting right now.
          </h3>
          <p className="text-gray-600 mt-2">
            You can join our WhatsApp community in the meantime.
          </p>
          <a
            href="https://chat.whatsapp.com/BEPdrPhne0j3T9ybNgIKtV" 
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 px-6 py-3 bg-[#DFA43A] text-black font-bold rounded-lg transition-all duration-200 
                     hover:shadow-lg hover:bg-[#e4b55c] focus:ring-4 focus:ring-[#DFA43A]/50 active:scale-95"
          >
            Join WhatsApp Community
          </a>
        </div>
          </div>

          <div className="mt-8 text-center text-sm text-gray-500 px-4">
            <p>By submitting this form, you agree to be contacted regarding your application.</p>
          </div>
        </div>
      </div>
    </div>
  );
}



