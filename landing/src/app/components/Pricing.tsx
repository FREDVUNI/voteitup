import React from "react";

const pricingPlans = [
  {
    name: "Free",
    price: "$0/month",
    features: [
      "Create up to 3 polls",
      "Basic analytics",
      "Email support",
      "Limited customization options",
    ],
  },
  {
    name: "Basic",
    price: "$9.99/month",
    features: [
      "Unlimited polls",
      "Advanced analytics",
      "Email and chat support",
      "Custom branding",
      "Export results to CSV",
      "Voter authentication",
    ],
  },
  {
    name: "Premium",
    price: "$99.99/year",
    features: [
      "All Basic Plan features",
      "Priority support",
      "Advanced security features",
      "API access",
      "Multi-language support",
      "Custom integrations",
    ],
  },
];

type Props = {};

export const Pricing = (props: Props) => {
  return (
    <section id="pricing" className="py-20 bg-gray-100">
      <div className="container mx-auto text-center px-4">
        <h3 className="text-3xl font-bold">Pricing Plans</h3>
        <p className="mt-4 text-lg text-gray-700">
          Choose the plan that best fits your needs.
        </p>
        <div className="mt-12 grid md:grid-cols-3 gap-8 items-stretch">
          {pricingPlans.map((plan, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-lg shadow-lg flex flex-col justify-between transform transition duration-500 hover:scale-105"
            >
              <div>
                <h4 className="text-2xl font-semibold mb-4">{plan.name}</h4>
                <p className="text-xl font-bold mb-4">{plan.price}</p>
                <ul className="text-center mb-6">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="mb-2 ">
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
              <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 transition duration-300">
                Select Plan
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
