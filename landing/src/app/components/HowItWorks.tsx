import React from "react";

const steps = [
  {
    title: "Step 1: School Management",
    description:
      "Register schools, create accounts, and manage class-level campaigns.",
    image: "/images/school.svg",
  },
  {
    title: "Step 2: Campaigns",
    description:
      "Create and manage campaigns with candidate registration and event tracking.",
    image: "/images/campaigns.svg",
  },
  {
    title: "Step 3: Voting",
    description:
      " Secure voting with real-time results and flexible eligibility settings.",
    image: "/images/voting.svg",
  },
];

type Props = {};

export const HowItWorks = (props: Props) => {
  return (
    <section
      id="how-it-works"
      className="relative py-20 bg-rgba(232, 236, 241, 1)"
    >
      <div className="container mx-auto text-center px-4">
      <div className="absolute inset-0 overflow-hidden">
        <svg
          className="absolute top-0 left-0 transform -translate-x-1/2 -translate-y-1/2"
          width="500"
          height="500"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="250" cy="250" r="250" fill="#3B82F6" fillOpacity="0.1" />
        </svg>
        <svg
          className="absolute bottom-0 right-0 transform translate-x-1/2 translate-y-1/2"
          width="400"
          height="400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="200" cy="200" r="200" fill="#6366F1" fillOpacity="0.1" />
        </svg>
      </div>
        <h3 className="text-3xl font-bold">How It Works</h3>
        <p className="mt-4 text-lg text-gray-700">
          VoteItUp streamlines the process of running campaigns and secure
          voting in schools.
        </p>
        <div className="mt-12 grid md:grid-cols-3 gap-8 items-start">
          {steps.map((step, index) => (
            <div
              key={index}
              className="col-span-3 md:col-span-1 bg-white p-6 shadow-md"
            >
              <h4 className="text-xl font-semibold text-gray-800">
                {step.title}
              </h4>
              <p className="mt-4 text-gray-600">{step.description}</p>
              <img
                src={step.image}
                alt={step.title}
                className="mx-auto mt-4 w-full h-80 object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
