"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import EventHead from "@/components/Eventheadsection/EventHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function SplEventRegister() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    waNumber: '',
    levelInDegree: '',
    availableAllDays: '',
    consent: false,
    comments: ''
  });

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required.';
    } 
    // else if (!formData.email.endsWith('@ds.study.iitm.ac.in')) {
    //   newErrors.email = 'Email must end with @ds.study.iitm.ac.in';
    // }

    if (!formData.waNumber.trim()) {
      newErrors.waNumber = 'WhatsApp number is required.';
    } else if (!/^\d{10}$/.test(formData.waNumber.trim())) {
      newErrors.waNumber = 'Enter a valid 10-digit WhatsApp number.';
    }

    if (!formData.levelInDegree) {
      newErrors.levelInDegree = 'Please select your level in degree.';
    }

    if (!formData.availableAllDays) {
      newErrors.availableAllDays = 'Please confirm your availability.';
    }

    if (!formData.consent) {
      newErrors.consent = 'You must agree to the rules and participation terms.';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (validationErrors.consent) {
        toast.error(validationErrors.consent);
      }
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const payload = {
      fullName: formData.fullName.trim(),
      studentEmail: formData.email.trim().toLowerCase(),
      waNumber: formData.waNumber.trim(),
      levelInBsDegree: formData.levelInDegree,
      availabilityConfirmation: formData.availableAllDays === 'yes',
      comments: formData.comments.trim()
    };
    const loadingToastId = toast.loading('Submitting your registration...');

    try {
      await api.post("/diplomacia-event", payload);
      toast.success("Registration submitted successfully!", {
        id: loadingToastId,
      });
      setSubmitted(true);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'We could not submit your registration right now. Please try again.',
        { id: loadingToastId }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  return (
    <div className="w-full overflow-x-hidden min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <EventHead eventname={"Rasor × Diplomacia"} />

      {/* <div className="container mx-auto px-4  py-12"> */}
      <div className="container mx-auto py-12">
        <div className="max-w-6xl mx-auto">

          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Event Registration</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto px-4">
              Fill in the details below to register for Rasor x Diplomacia. Make sure all information is accurate before submitting.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">

            <div className="bg-[#861e1d] px-4 sm:px-8 py-6">
              <h3 className="text-xl font-semibold text-white">Registration Form</h3>
              <p className="text-red-100 mt-1">Fill in your details below</p>
            </div>

            {submitted ? (
              <div className="p-10 flex flex-col items-center justify-center text-center min-h-[300px] rounded-3xl bg-gradient-to-br from-[#FEF6E0] via-[#FFF3D6] to-white shadow-xl">
                <div className="w-16 h-16 rounded-full bg-[#DFA43A]/15 flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-[#DFA43A]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">You're registered!</h3>
                <p className="text-gray-600 mt-2 max-w-md">
                  Your registration for Diplomacia has been received. Keep an eye on your email for further updates.
                </p>
                <div className="mt-6 flex flex-col items-center gap-4">
                  <Button asChild variant="default" className="bg-[#DFA43A] text-black hover:bg-[#e4b55c] shadow-lg shadow-[#DFA43A]/20 px-8 py-3">
                    <a href="https://chat.whatsapp.com/KzlMj3X3708G9idAPu7Hk6?mode=gi_t" target="_blank" rel="noopener noreferrer">
                      Join the WhatsApp group
                    </a>
                  </Button>
                  <p className="text-sm text-gray-500 max-w-sm">
                    Open the group to receive event updates, reminders, and important announcements.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 sm:p-10">
                <form onSubmit={handleSubmit} className="space-y-8" noValidate>

                  {/* Row 1: Full Name + Email */}
                  <div className="grid md:grid-cols-2 gap-6 sm:gap-10">
                    <div className="space-y-2">
                      <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                        Full Name <span className="text-[#861e1d]">*</span>
                      </label>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        placeholder="Enter your full name"
                        value={formData.fullName}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#DFA43A] focus:border-[#DFA43A] ${
                          errors.fullName ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.fullName && (
                        <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                        Student Email ID <span className="text-[#861e1d]">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        placeholder="you@ds/es.study.iitm.ac.in"
                        value={formData.email}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#DFA43A] focus:border-[#DFA43A] ${
                          errors.email ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.email && (
                        <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  {/* Row 2: WA Number + Level in Degree */}
                  <div className="grid md:grid-cols-2 gap-6 sm:gap-10">
                    <div className="space-y-2">
                      <label htmlFor="waNumber" className="block text-sm font-medium text-gray-700">
                        WhatsApp Number <span className="text-[#861e1d]">*</span>
                      </label>
                      <input
                        type="tel"
                        inputMode='numeric'
                        pattern="[0-9]*"
                        id="waNumber"
                        name="waNumber"
                        placeholder="10-digit mobile number"
                        value={formData.waNumber}
                        onChange={handleChange}
                        maxLength={10}
                        className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#DFA43A] focus:border-[#DFA43A] ${
                          errors.waNumber ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.waNumber && (
                        <p className="text-red-500 text-xs mt-1">{errors.waNumber}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="levelInDegree" className="block text-sm font-medium text-gray-700">
                        Level in BS Degree <span className="text-[#861e1d]">*</span>
                      </label>
                      <select
                        id="levelInDegree"
                        name="levelInDegree"
                        value={formData.levelInDegree}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#DFA43A] focus:border-[#DFA43A] ${
                          errors.levelInDegree ? 'border-red-500' : 'border-gray-300'
                        }`}
                      >
                        <option value="">Select your level</option>
                        <option value="foundation">Foundation</option>
                        <option value="diploma">Diploma</option>
                        <option value="B.Sc">Degree (BSc.)</option>
                        <option value="B.S">Degree (BS)</option>
                      </select>
                      {errors.levelInDegree && (
                        <p className="text-red-500 text-xs mt-1">{errors.levelInDegree}</p>
                      )}
                    </div>
                  </div>

                  {/* Availability — single Yes/No question */}
                  <div className="grid md:grid-cols-2 gap-6 sm:gap-10">
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-700">
                        Available for all 3 days? <span className="text-[#861e1d]">*</span>
                      </p>
                      <div className="flex gap-3">
                        {['yes', 'no'].map((option) => (
                          <label
                            key={option}
                            className={`flex-1 flex items-center justify-center py-3 rounded-lg border cursor-pointer font-medium text-sm transition-all duration-200
                              ${formData.availableAllDays === option
                                ? 'bg-[#DFA43A] border-[#DFA43A] text-black'
                                : 'bg-gray-50 border-gray-300 text-gray-700 hover:border-[#DFA43A]'
                              }
                              ${errors.availableAllDays ? 'border-red-400' : ''}
                            `}
                          >
                            <Input
                              type="radio"
                              name="availableAllDays"
                              value={option}
                              checked={formData.availableAllDays === option}
                              onChange={handleChange}
                              className="sr-only"
                            />
                            {option === 'yes' ? 'Yes' : 'No'}
                          </label>
                        ))}
                      </div>
                      {errors.availableAllDays && (
                        <p className="text-red-500 text-xs mt-1">{errors.availableAllDays}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="comments" className="block text-sm font-medium text-gray-700">
                        Additional Comments(if any)
                      </label>
                      <input
                        type="text"
                        id="comments"
                        name="comments"
                        placeholder="Additional Comments"
                        value={formData.comments}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#DFA43A] focus:border-[#DFA43A]`}
                      />
                    </div>
                  </div>                  

                  {/* Consent Checkbox */}
                  <div className="space-y-2">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name="consent"
                        checked={formData.consent}
                        onChange={handleChange}
                        className="mt-1 w-4 h-4 accent-[#DFA43A] flex-shrink-0"
                      />
                      <span className="text-sm text-gray-700">
                        I agree to the rules and participation terms of RasorXDiplomacia. I confirm that all information provided is accurate and I commit to attending the event as per my availability declaration above.
                      </span>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <div className="flex justify-center">
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-8 sm:px-12 py-4 bg-gradient-to-r from-[#DFA43A] to-[#e4b55c] text-black font-bold rounded-lg 
                               transition-all duration-200 hover:shadow-lg hover:from-[#e4b55c] hover:to-[#DFA43A] 
                               focus:ring-4 focus:ring-[#DFA43A]/50 active:transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit Registration'}
                    </Button>
                  </div>

                </form>
              </div>
            )}
          </div>

          <div className="mt-8 text-center text-sm text-gray-500 px-4">
            <p>By submitting this form, you agree to be contacted regarding your registration.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
