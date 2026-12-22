import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faBolt, faStar, faCrown } from "@fortawesome/free-solid-svg-icons";
import { REGISTER_URL } from "../lib/config";
import { Reveal } from "./Reveal";
import { DecorativeBlobs } from "./DecorativeBlobs";

const pricingPlans = [
  {
    name: "Free",
    price: "$0",
    period: "/month",
    icon: faBolt,
    features: [
      "Create up to 3 polls",
      "Basic analytics",
      "Email support",
      "Limited customization options",
    ],
    popular: false,
  },
  {
    name: "Basic",
    price: "$9.99",
    period: "/month",
    icon: faStar,
    features: [
      "Unlimited polls",
      "Advanced analytics",
      "Email and chat support",
      "Custom branding",
      "Export results to CSV",
      "Voter authentication",
    ],
    popular: true,
  },
  {
    name: "Premium",
    price: "$99.99",
    period: "/year",
    icon: faCrown,
    features: [
      "All Basic Plan features",
      "Priority support",
      "Advanced security features",
      "API access",
      "Multi-language support",
      "Custom integrations",
    ],
    popular: false,
  },
];

export const Pricing = () => {
  return (
    <section id="pricing" className="relative overflow-hidden py-20 bg-gray-100">
      <DecorativeBlobs />
      <div className="relative container mx-auto text-center px-4">
        <Reveal>
          <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">
            Pricing
          </p>
          <h3 className="mt-2 text-3xl md:text-4xl font-bold tracking-tight">
            Pricing Plans
          </h3>
          <p className="mt-4 text-lg text-gray-700">
            Choose the plan that best fits your needs.
          </p>
        </Reveal>
        <div className="mt-12 grid md:grid-cols-3 gap-8 items-stretch">
          {pricingPlans.map((plan, index) => (
            <Reveal
              key={index}
              delay={index * 120}
              className={`relative bg-white p-8 min-h-[28rem] rounded-2xl flex flex-col justify-between transform transition duration-500 hover:scale-105 ${
                plan.popular
                  ? "shadow-xl ring-2 ring-indigo-600"
                  : "shadow-lg"
              }`}
            >
              {plan.popular && (
                <span className="animate-pulse-ring absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-semibold">
                  Most Popular
                </span>
              )}
              <div>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 mb-4">
                  <FontAwesomeIcon icon={plan.icon} className="w-5 h-5 text-indigo-600" />
                </span>
                <h4 className="text-2xl font-semibold mb-2">{plan.name}</h4>
                <p className="mb-6">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  <span className="text-gray-500">{plan.period}</span>
                </p>
                <div className="border-t border-gray-100 mb-6" />
                <ul className="text-left mb-6 space-y-4">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-gray-700">
                      <FontAwesomeIcon
                        icon={faCheck}
                        className="w-3.5 h-3.5 mt-1.5 text-indigo-600 shrink-0"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={REGISTER_URL}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-full active:scale-95 transition-all"
              >
                Select Plan
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
