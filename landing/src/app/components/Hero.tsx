import React from "react";

type Props = {};

export const Hero = (props: Props) => {
  return (
    <section
      className="relative bg-cover bg-center h-screen"
      style={{ backgroundImage: "url('./images/voters.jpg')" }}
    >
      <div className="absolute inset-0 bg-black bg-opacity-80"></div>
      <div className="relative z-10 flex flex-col justify-center items-center h-full text-center text-white max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl tracking-tight font-extrabold text-gray-100 sm:text-5xl md:text-6xl">
          <span className="block">Campaign Smart,</span>
          <span className="block text-indigo-600">Vote Easy</span>
        </h1>
        <p className="mt-3 max-w-md mx-auto text-base text-gray-100 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
          VoteItUp is the ultimate SaaS solution for schools to run campaigns
          and voting processes seamlessly.
        </p>
        <div className="mt-6 flex space-x-4">
          <a
            href="/signup"
            className="flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 md:py-4 md:text-lg"
          >
            Get started
          </a>
          <a
            href="#features"
            className="flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-indigo-600 bg-white hover:bg-gray-50 md:py-4 md:text-lg"
          >
            Learn more
          </a>
        </div>
      </div>
    </section>
  );
};
