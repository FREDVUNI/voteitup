import React from "react";

type Poll = {
  id: number;
  question: string;
  options: string[];
};

const dummyPolls: Poll[] = [
  {
    id: 1,
    question: "Who should be the next school president?",
    options: ["Alice", "Bob", "Charlie", "Diana"],
  },
  {
    id: 2,
    question: "What should be the theme for the next school event?",
    options: ["Space", "Underwater", "Jungle", "Medieval"],
  },
];

export const Voting = () => {
  return (
    <section id="voting" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <h3 className="text-3xl font-bold text-gray-800 text-center">
          Vote Now
        </h3>
        <p className="mt-4 text-lg text-gray-700 text-center">
          Participate in the ongoing polls and make your voice heard!
        </p>
        <div className="mt-8">
          {dummyPolls.map((poll) => (
            <div key={poll.id} className="mb-8">
              <h4 className="text-xl font-semibold text-gray-800">
                {poll.question}
              </h4>
              <ul className="mt-4">
                {poll.options.map((option, index) => (
                  <li key={index} className="mt-2">
                    <button className="px-4 py-2 bg-blue-500 text-white rounded">
                      {option}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
