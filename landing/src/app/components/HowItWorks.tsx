import React from "react";
import Image from "next/image";
import { DecorativeBlobs } from "./DecorativeBlobs";
import { Reveal } from "./Reveal";

const steps = [
  {
    title: "School Management",
    description:
      "Register schools, create accounts, and manage class-level campaigns.",
    image: "/images/how-it-works-1.jpg",
    alt: "A school administrator addressing a classroom of students",
  },
  {
    title: "Campaigns",
    description:
      "Create and manage campaigns with candidate registration and event tracking.",
    image: "/images/how-it-works-2.jpg",
    alt: "Students setting up a campaign together on a laptop",
  },
  {
    title: "Voting",
    description:
      "Secure voting with real-time results and flexible eligibility settings.",
    image: "/images/how-it-works-3.jpg",
    alt: "Students reviewing voting results together",
  },
];

export const HowItWorks = () => {
  return (
    <section id="how-it-works" className="relative py-20 bg-gray-50">
      <DecorativeBlobs />
      <div className="relative container mx-auto text-center px-4">
        <Reveal>
          <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">
            The Process
          </p>
          <h3 className="mt-2 text-3xl md:text-4xl font-bold tracking-tight">
            How It Works
          </h3>
          <p className="mt-4 text-lg text-gray-700">
            VoteItUp streamlines the process of running campaigns and secure
            voting in schools.
          </p>
        </Reveal>
        <div className="relative mt-12">
          <div
            aria-hidden
            className="hidden md:block absolute top-[2.75rem] left-0 right-0 h-0.5 bg-indigo-200"
          />
          <div className="relative grid md:grid-cols-3 gap-8 items-start">
          {steps.map((step, index) => (
            <Reveal key={index} delay={index * 120}>
            <div
              className="relative bg-white p-6 shadow-md rounded-2xl text-left overflow-hidden transition-transform duration-300 hover:-translate-y-1"
            >
              <span
                aria-hidden
                className="absolute -top-3 right-2 text-7xl font-bold text-indigo-50/70 select-none"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="relative flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white font-bold">
                  {index + 1}
                </span>
                <h4 className="text-xl font-semibold text-gray-800">
                  {step.title}
                </h4>
              </div>
              <p className="relative mt-4 text-gray-600">{step.description}</p>
              <div className="relative mt-4 -mx-6 -mb-6 h-[28rem] overflow-hidden group">
                <Image
                  src={step.image}
                  alt={step.alt}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              </div>
            </div>
            </Reveal>
          ))}
          </div>
        </div>
      </div>
    </section>
  );
};
