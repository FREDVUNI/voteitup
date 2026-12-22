"use client";

import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faBolt, faStar, faCrown } from "@fortawesome/free-solid-svg-icons";
import { API_URL, DASHBOARD_URL, REGISTER_URL } from "../lib/config";
import { useIsLoggedIn } from "../lib/useSession";
import { Reveal } from "./Reveal";
import { DecorativeBlobs } from "./DecorativeBlobs";

interface Plan {
  id: number;
  name: string;
  priceCents: number;
  interval: "month" | "year";
  description: string | null;
  features: string[];
  isPopular: boolean;
  sortOrder: number;
}

const icons = [faBolt, faStar, faCrown];

function formatPrice(cents: number): string {
  if (cents === 0) return "$0";
  const amount = cents / 100;
  return `$${amount % 1 === 0 ? amount.toFixed(0) : amount.toFixed(2)}`;
}

export const Pricing = () => {
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const isLoggedIn = useIsLoggedIn();

  useEffect(() => {
    fetch(`${API_URL}/plans`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setPlans)
      .catch(() => setPlans([]));
  }, []);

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
        {plans === null && (
          <p className="mt-12 text-gray-500">Loading plans…</p>
        )}

        {plans !== null && plans.length === 0 && (
          <p className="mt-12 text-gray-500">
            Pricing is being updated — check back soon.
          </p>
        )}

        {plans !== null && plans.length > 0 && (
          <div className="mt-12 grid md:grid-cols-3 gap-8 items-stretch">
            {plans.map((plan, index) => (
              <Reveal
                key={plan.id}
                delay={index * 120}
                className={`relative bg-white p-8 min-h-[28rem] rounded-2xl flex flex-col justify-between transform transition duration-500 hover:scale-105 ${
                  plan.isPopular
                    ? "shadow-xl ring-2 ring-indigo-600"
                    : "shadow-lg"
                }`}
              >
                {plan.isPopular && (
                  <span className="animate-pulse-ring absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-semibold">
                    Most Popular
                  </span>
                )}
                <div>
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 mb-4">
                    <FontAwesomeIcon
                      icon={icons[index % icons.length]}
                      className="w-5 h-5 text-indigo-600"
                    />
                  </span>
                  <h4 className="text-2xl font-semibold mb-2">{plan.name}</h4>
                  <p className="mb-6">
                    <span className="text-3xl font-bold">
                      {formatPrice(plan.priceCents)}
                    </span>
                    <span className="text-gray-500">
                      /{plan.interval === "year" ? "year" : "month"}
                    </span>
                  </p>
                  {plan.description && (
                    <p className="-mt-4 mb-6 text-sm text-gray-500">
                      {plan.description}
                    </p>
                  )}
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
                  href={isLoggedIn ? DASHBOARD_URL : REGISTER_URL}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-full active:scale-95 transition-all"
                >
                  {isLoggedIn ? "Go to Dashboard" : "Select Plan"}
                </a>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
