import React from "react";
import Image from "next/image";
import { DecorativeBlobs } from "./DecorativeBlobs";
import { Reveal } from "./Reveal";

export const About = () => {
  return (
    <section id="about" className="relative overflow-hidden py-20 bg-gray-100">
      <DecorativeBlobs />
      <div className="relative container mx-auto px-4 flex flex-col md:flex-row items-center gap-10 md:gap-16">
        <Reveal className="md:w-1/2">
          <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">
            Who We Are
          </p>
          <h3 className="mt-2 text-3xl md:text-4xl font-bold tracking-tight text-gray-800">
            About Us
          </h3>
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
        </Reveal>
        <Reveal
          delay={150}
          className="md:w-1/2 mt-8 md:mt-0 relative h-80 md:h-96 w-full rounded-2xl overflow-hidden shadow-xl"
        >
          <Image
            src="/images/about-students.jpg"
            alt="A group of students smiling together at school"
            fill
            className="object-cover"
          />
        </Reveal>
      </div>
    </section>
  );
};
