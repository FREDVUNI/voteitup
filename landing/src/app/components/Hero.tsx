"use client";

import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { DASHBOARD_URL, REGISTER_URL } from "../lib/config";
import { useIsLoggedIn } from "../lib/useSession";
import { Reveal } from "./Reveal";
import { HeroScrollImage } from "./HeroScrollImage";

const highlights = [
  "One vote per student",
  "Real-time results",
  "Built for every school",
];

export const Hero = () => {
  const isLoggedIn = useIsLoggedIn();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-purple-50 pt-28 pb-20 md:pt-36 md:pb-28">
      <div
        aria-hidden
        className="animate-float-blob absolute -top-24 -left-24 w-96 h-96 rounded-full bg-indigo-300/30 blur-3xl"
      />
      <div
        aria-hidden
        className="animate-float-blob-delayed absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-purple-300/30 blur-3xl"
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-50 [background-image:radial-gradient(circle,rgba(79,70,229,0.18)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black_40%,transparent_100%)]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-12 items-center">
        <Reveal className="text-center md:text-left">
          <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-indigo-100 text-indigo-700">
            Built for school elections & student government
          </span>
          <h1 className="mt-6 text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
            <span className="block">Campaign Smart,</span>
            <span className="block italic font-medium bg-gradient-to-r from-indigo-600 to-purple-500 bg-clip-text text-transparent">
              Vote Easy
            </span>
          </h1>
          <p className="mt-5 text-base text-gray-600 sm:text-lg md:text-xl max-w-xl mx-auto md:mx-0">
            VoteItUp is the ultimate SaaS solution for schools to run campaigns
            and voting processes seamlessly.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:gap-4 justify-center md:justify-start">
            <a
              href={isLoggedIn ? DASHBOARD_URL : REGISTER_URL}
              className="flex items-center justify-center px-8 py-3 text-base font-medium rounded-full text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 md:py-4 md:text-lg transition-all"
            >
              {isLoggedIn ? "Go to Dashboard" : "Get started"}
            </a>
            <a
              href="#features"
              className="flex items-center justify-center px-6 py-3 text-base font-medium rounded-full text-indigo-600 bg-white border border-indigo-200 hover:bg-indigo-50 active:scale-95 md:py-4 md:text-lg transition-all"
            >
              Learn more
            </a>
          </div>
          <p className="mt-4 text-sm text-gray-500">
            Free to start · No credit card required
          </p>
        </Reveal>

        <Reveal delay={150} className="relative mt-8 md:mt-0">
          <HeroScrollImage />

          <div className="hidden sm:block absolute -bottom-6 -left-6 w-56 bg-white rounded-xl shadow-xl p-4">
            <p className="text-xs font-semibold text-gray-500">
              Best School Lunch?
            </p>
            <div className="mt-3 space-y-2">
              <div>
                <div className="flex justify-between text-xs text-gray-600 mb-1">
                  <span>Matooke</span>
                  <span>64%</span>
                </div>
                <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full animate-grow-bar"
                    style={
                      {
                        "--bar-width": "64%",
                        animationDelay: "900ms",
                      } as React.CSSProperties
                    }
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs text-gray-600 mb-1">
                  <span>Posho & Beans</span>
                  <span>36%</span>
                </div>
                <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-300 rounded-full animate-grow-bar"
                    style={
                      {
                        "--bar-width": "36%",
                        animationDelay: "1050ms",
                      } as React.CSSProperties
                    }
                  />
                </div>
              </div>
            </div>
            <p className="mt-3 text-[10px] text-gray-400">
              Live results · 128 votes
            </p>
          </div>
        </Reveal>
      </div>

      <Reveal
        delay={400}
        className="relative mt-20 md:mt-24 pt-8 border-t border-indigo-100 max-w-4xl mx-auto flex flex-wrap justify-center gap-x-10 gap-y-4 px-4"
      >
        {highlights.map((label) => (
          <span
            key={label}
            className="flex items-center gap-2 text-sm font-medium text-gray-700"
          >
            <FontAwesomeIcon icon={faCheck} className="w-3.5 h-3.5 text-indigo-600" />
            {label}
          </span>
        ))}
      </Reveal>
    </section>
  );
};
