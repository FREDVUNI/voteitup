import React from "react";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faChartLine,
  faLock,
  faCogs,
  faFileAlt,
} from "@fortawesome/free-solid-svg-icons";
import { DecorativeBlobs } from "./DecorativeBlobs";
import { Reveal } from "./Reveal";

const features = [
  {
    title: "User Management",
    description: "Easily manage users and their roles within the platform.",
    icon: faUser,
  },
  {
    title: "Real-Time Analytics",
    description:
      "Get real-time insights and analytics on campaign performance.",
    icon: faChartLine,
  },
  {
    title: "Secure Voting",
    description: "Ensure secure and transparent voting processes.",
    icon: faLock,
  },
  {
    title: "Customizable Campaigns",
    description: "Create and customize campaigns to fit your needs.",
    icon: faCogs,
  },
  {
    title: "Detailed Reporting",
    description: "Generate detailed reports on campaign and voting results.",
    icon: faFileAlt,
  },
];

export const Features = () => {
  const [hero, ...rest] = features;

  return (
    <section id="features" className="relative py-20 bg-white text-gray-800">
      <DecorativeBlobs />
      <div className="relative container mx-auto px-4">
        <Reveal className="text-center mb-12">
          <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">
            Features
          </p>
          <h3 className="mt-2 text-3xl md:text-4xl font-bold tracking-tight">
            Everything your school needs
          </h3>
          <p className="mt-4 text-lg text-gray-700">
            One platform for running campaigns and secure voting, start to finish.
          </p>
          <p className="mt-3 text-xl md:text-2xl font-medium text-gray-900 italic">
            No paperwork. No spreadsheets. Just clear, fair results.
          </p>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-6">
          <Reveal className="md:col-span-2 relative min-h-[20rem] rounded-2xl overflow-hidden group">
            <Image
              src="/images/features-students.jpg"
              alt="A teacher helping students with their schoolwork"
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-transparent" />
          </Reveal>

          <Reveal
            delay={100}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 p-6 text-white flex flex-col justify-center transition-transform duration-300 hover:-translate-y-1"
          >
            <div
              aria-hidden
              className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle,rgba(255,255,255,0.7)_1px,transparent_1px)] [background-size:16px_16px]"
            />
            <div className="relative flex -space-x-3">
              {["AO", "FH", "ZD", "+17"].map((initials) => (
                <span
                  key={initials}
                  className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-indigo-600 bg-white/20 backdrop-blur-sm text-[11px] font-semibold"
                >
                  {initials}
                </span>
              ))}
            </div>
            <span className="relative mt-5 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15">
              <FontAwesomeIcon icon={hero.icon} className="w-5 h-5 text-white" />
            </span>
            <h4 className="relative mt-4 text-xl font-semibold">{hero.title}</h4>
            <p className="relative mt-2 text-indigo-100">{hero.description}</p>
          </Reveal>

          {rest.slice(0, 3).map((feature, index) => (
            <Reveal
              key={feature.title}
              delay={200 + index * 100}
              className="rounded-2xl bg-gray-50 border border-gray-100 p-6 shadow-sm transition-transform duration-300 hover:-translate-y-1"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-100">
                <FontAwesomeIcon
                  icon={feature.icon}
                  className="w-5 h-5 text-indigo-600"
                />
              </span>
              <h4 className="mt-4 text-xl font-semibold">{feature.title}</h4>
              <p className="mt-2 text-gray-600">{feature.description}</p>
            </Reveal>
          ))}

          <Reveal
            delay={500}
            className="md:col-span-3 rounded-2xl bg-gray-50 border border-gray-100 p-6 shadow-sm flex items-center gap-4 transition-transform duration-300 hover:-translate-y-1"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-100">
              <FontAwesomeIcon
                icon={rest[3].icon}
                className="w-5 h-5 text-indigo-600"
              />
            </span>
            <div>
              <h4 className="text-xl font-semibold">{rest[3].title}</h4>
              <p className="mt-1 text-gray-600">{rest[3].description}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
