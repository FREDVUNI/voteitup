"use client";

import React from "react";
import Image from "next/image";
import { DASHBOARD_URL, REGISTER_URL } from "../lib/config";
import { useIsLoggedIn } from "../lib/useSession";
import { Reveal } from "./Reveal";

export const CTA = () => {
  const isLoggedIn = useIsLoggedIn();

  return (
    <section className="relative overflow-hidden py-24 text-white text-center">
      <Image
        src="/images/cta-students.jpg"
        alt="African students gathered at their school"
        fill
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/75 via-indigo-700/65 to-purple-800/75" />
      <div
        aria-hidden
        className="animate-float-blob absolute -top-20 -left-20 w-72 h-72 rounded-full bg-white/10 blur-3xl"
      />
      <div
        aria-hidden
        className="animate-float-blob-delayed absolute -bottom-20 -right-20 w-72 h-72 rounded-full bg-purple-400/20 blur-3xl"
      />
      <Reveal className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
          Ready to Engage Your Audience?
        </h2>
        <p className="mt-4 text-indigo-100">
          Start creating polls and make your voice heard today!
        </p>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href={isLoggedIn ? DASHBOARD_URL : REGISTER_URL}
            className="bg-white text-indigo-600 px-6 py-3 rounded-full shadow-md hover:bg-gray-100 active:scale-95 transition-all font-medium"
          >
            {isLoggedIn ? "Go to Dashboard" : "Get Started for Free"}
          </a>
          <a
            href="#features"
            className="px-6 py-3 rounded-full border border-white/40 text-white hover:bg-white/10 active:scale-95 transition-all font-medium"
          >
            See how it works
          </a>
        </div>
        <p className="mt-4 text-sm text-indigo-200">
          Free to start · No credit card required
        </p>
      </Reveal>
    </section>
  );
};
