"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { useAuth, isAdminUser } from "@/context/AuthContext";

const LoginForm = () => {
  const { loginWithGoogle, loginWithEmail } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams?.get("from") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [emailSubmitting, setEmailSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handlePostLoginRedirect = (loggedInUser: {
    role?: string;
  }) => {
    if (redirectParam) {
      router.replace(redirectParam);
      return;
    }
    if (
      loggedInUser?.role &&
      ["rnd", "pr", "webops", "master_admin"].includes(loggedInUser.role)
    ) {
      router.replace("/admin");
    } else {
      router.replace("/");
    }
  };

  const handleGoogleLogin = async () => {
    if (googleLoading || emailSubmitting) return;
    setGoogleLoading(true);
    setError("");

    try {
      const user = await loginWithGoogle();
      toast.success(`Welcome, ${user.name || user.email}!`);
      handlePostLoginRedirect(user);
    } catch (err: unknown) {
      console.error("Google login error:", err);
      const firebaseError = err as { code?: string; message?: string };

      switch (firebaseError.code) {
        case "auth/popup-closed-by-user":
          setError("Google sign-in was cancelled.");
          break;
        case "auth/popup-blocked":
          setError("Your browser blocked the Google sign-in popup.");
          break;
        case "auth/cancelled-popup-request":
          setError("Another Google sign-in request is already active.");
          break;
        default:
          setError(
            firebaseError.message || "Google sign-in failed. Please try again."
          );
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (emailSubmitting || googleLoading) return;
    setEmailSubmitting(true);
    setError("");

    try {
      const user = await loginWithEmail(email, password);
      toast.success(
        isAdminUser(user)
          ? `Logged into Admin Portal as ${user.name}`
          : `Welcome back, ${user.name}!`
      );
      handlePostLoginRedirect(user);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } }; message?: string })
          ?.response?.data?.message ||
        (err as { message?: string })?.message ||
        "Invalid email or password.";
      setError(message);
      toast.error(message);
    } finally {
      setEmailSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader>
        <div className="flex flex-col mb-4">
          <div className="flex flex-row gap-2">
            <img
              className="rounded-full h-[6vh] my-auto"
              src="/logorasor.svg"
              alt="Logo"
            />
            <div className="flex-col self-center">
              <h1 className="font-bold text-lg tracking-wider">RaSoR</h1>
            </div>
          </div>
          <hr className="border-[2px] mt-2 border-[#861D1D]" />
        </div>

        <CardTitle>Login to your account</CardTitle>
        <CardDescription>
          Sign in with your IIT Madras Google account or Admin credentials
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Google Sign-In for IITM Students & Admins */}
        <div className="flex flex-col gap-3">
          <Button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading || emailSubmitting}
            className="w-full bg-[#861D1D] hover:bg-[#6f1717] text-white"
          >
            {googleLoading ? "Signing in..." : "Continue with Google (IITM)"}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Verified IIT Madras student email accounts (@study.iitm.ac.in, @ds, @es)
          </p>
        </div>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-gray-200 w-full" />
          <span className="bg-white px-3 text-xs uppercase text-gray-400">
            or email login
          </span>
          <div className="border-t border-gray-200 w-full" />
        </div>

        {/* Email & Password Login */}
        <form onSubmit={handleEmailSubmit}>
          <div className="flex flex-col gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@ds.study.iitm.ac.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="outline"
              className="w-full border-[#861D1D] text-[#861D1D] hover:bg-[#861D1D] hover:text-white"
              disabled={emailSubmitting || googleLoading}
            >
              {emailSubmitting ? "Logging in…" : "Login with Email"}
            </Button>
          </div>
          <div className="mt-4 text-center text-xs text-muted-foreground">
            By logging in, you agree to our terms and conditions
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default LoginForm;