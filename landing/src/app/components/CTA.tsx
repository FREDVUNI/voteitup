import React from "react";

type Props = {};

export const CTA = (props: Props) => {
  return (
    <section className="py-20 bg-blue-600 text-white text-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold">Ready to Engage Your Audience?</h2>
        <p className="mt-4">
          Start creating polls and make your voice heard today!
        </p>
        <div className="mt-6">
          <a
            href="#signup"
            className="bg-white text-blue-600 px-6 py-3 rounded-md shadow-md hover:bg-gray-100"
          >
            Get Started for Free
          </a>
        </div>
      </div>
    </section>
  );
};
