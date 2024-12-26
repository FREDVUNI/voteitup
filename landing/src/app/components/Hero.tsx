import React from "react";

type Props = {};

export const Hero = (props: Props) => {
  return (
    <section
      className="relative bg-cover bg-center h-screen"
      style={{ backgroundImage: "url('./images/voters.jpg')" }}
    >
      <div className="absolute inset-0 bg-black bg-opacity-80"></div>
      <div className="relative z-10 flex flex-col justify-center items-center h-full text-center text-white px-4 py-4">
        <h1 className="text-5xl md:text-4xl font-bold leading-tight">
          Simplify Your Voting Process
        </h1>
        <p className="mt-4 text-sm md:text-lg max-w-2xl">
          VoteItUp is a SaaS app designed to simplify school campaigns and
          voting processes. Secure, efficient, and easy to use.
        </p>
        <div className="mt-6 flex space-x-4">
          <a
            href="#get-started"
            className="bg-blue-800 hover:bg-blue-700 text-white py-3 px-6 transition duration-300"
          >
            Get Started
          </a>
          <a
            href="#learn-more"
            className="bg-transparent border-2 border-white hover:bg-white hover:text-blue-500 text-white py-3 px-6 transition duration-300"
          >
            Learn More
          </a>
        </div>
      </div>
    </section>
  );
};
