import React from "react";

type Props = {};

export const About = (props: Props) => {
  return (
    <section id="about" className="py-20 bg-gray-100">
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center">
        <div className="md:w-1/2">
          <h3 className="text-3xl font-bold text-gray-800">About Us</h3>
          <p className="mt-4 text-lg text-gray-700">
            VoteItUp is dedicated to streamlining the process of running
            campaigns and secure voting in schools. Our platform provides a
            comprehensive solution for managing school elections, from candidate
            registration to real-time voting results.
          </p>
          <p className="mt-4 text-lg text-gray-700">
            Our mission is to empower students and educators with the tools they
            need to conduct fair and transparent elections, fostering a sense of
            community and civic responsibility.
          </p>
        </div>
        <div className="md:w-1/2 mt-8 md:mt-0">
          <img
            src="/images/voting.jpg"
            alt="About Us"
            className="w-full h-auto"
          />
        </div>
      </div>
    </section>
  );
};
