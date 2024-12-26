import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faChartLine,
  faLock,
  faCogs,
  faFileAlt,
} from "@fortawesome/free-solid-svg-icons";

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

type Props = {};

export const Features = (props: Props) => {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-center">
        <div className="container mx-auto px-4">
          <h1 className="text-5xl font-bold mb-4">Welcome to VoteItUp</h1>
          <p className="text-xl mb-8">
            The best platform for secure and efficient voting.
          </p>
          <button className="bg-white text-blue-500 font-semibold py-2 px-4 rounded-full shadow-lg hover:bg-gray-200 transition duration-300">
            Get Started
          </button>
        </div>
      </section>

      {/* Wave SVG */}
      <div className="relative">
        <svg
          className="absolute block w-full h-24"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1366 128"
        >
          <g id="Wave-1">
            <path
              id="Rectangle"
              className="fill-current text-white"
              d="M0,0C623,0,667,151.4614,1366,121.6993V128H0Z"
            ></path>
          </g>
        </svg>
      </div>

      {/* Features Section */}
      <section id="features" className="relative py-20 bg-white text-gray-800">
        <div className="absolute inset-0 overflow-hidden">
          <svg
            className="absolute top-0 left-0 transform -translate-x-1/2 -translate-y-1/2"
            width="500"
            height="500"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="250"
              cy="250"
              r="250"
              fill="#3B82F6"
              fillOpacity="0.1"
            />
          </svg>
          <svg
            className="absolute bottom-0 right-0 transform translate-x-1/2 translate-y-1/2"
            width="400"
            height="400"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="200"
              cy="200"
              r="200"
              fill="#6366F1"
              fillOpacity="0.1"
            />
          </svg>
        </div>
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="flex items-center justify-center">
              <img
                src="/images/22.png"
                alt="Feature Image"
                className="w-full h-auto rounded-lg shadow-lg transform transition duration-500 hover:scale-105"
              />
            </div>
            <div className="grid gap-8">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="flex items-start bg-gray-100 p-6 rounded-lg shadow-lg transform transition duration-500 hover:scale-105"
                >
                  <FontAwesomeIcon
                    icon={feature.icon}
                    className="w-8 h-8 mr-4 text-blue-500"
                  />
                  <div>
                    <h4 className="text-xl font-semibold">{feature.title}</h4>
                    <p className="mt-2">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
