"use client";

import { Suspense } from "react";
import LoginForm from "@/components/LoginForm/LoginForm";
import EventHead from "@/components/Eventheadsection/EventHead";

const Login = () => {
  return (
    <>
      <EventHead eventname="login" />
      <div className="flex justify-center items-center my-16 px-4">
        <Suspense fallback={<div className="py-10 text-gray-500">Loading login...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </>
  );
};

export default Login;
