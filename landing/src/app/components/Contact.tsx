"use client";

import React, { FormEvent, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEnvelope,
  faClock,
  faComments,
  faShieldHalved,
} from "@fortawesome/free-solid-svg-icons";
import { DecorativeBlobs } from "./DecorativeBlobs";
import { Reveal } from "./Reveal";
import { API_URL } from "../lib/config";

const quickFacts = [
  {
    icon: faClock,
    title: "Fast response",
    description: "We usually reply within 24 hours on school days.",
  },
  {
    icon: faComments,
    title: "Real people, not bots",
    description: "A real member of the VoteItUp team reads every message.",
  },
  {
    icon: faShieldHalved,
    title: "Your data stays yours",
    description: "Nothing you share here is shared outside your school.",
  },
];

export const Contact = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch(`${API_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" className="relative py-20 bg-gray-100">
      <DecorativeBlobs />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-12 items-start">
        <Reveal className="text-center md:text-left">
          <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">
            Get In Touch
          </p>
          <h2 className="mt-2 text-3xl md:text-4xl font-bold tracking-tight">
            Contact Us
          </h2>
          <p className="mt-4 text-gray-600">
            Have questions or feedback? We’d love to hear from you! Whether
            you&apos;re setting up your first campaign or just exploring,
            we&apos;re happy to help.
          </p>
          <a
            href="mailto:support@voteitup.com"
            className="mt-6 flex items-center gap-3 rounded-xl bg-white border border-gray-100 shadow-sm p-4 hover:shadow-md transition-shadow"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100">
              <FontAwesomeIcon icon={faEnvelope} className="w-4 h-4 text-indigo-600" />
            </span>
            <span className="text-left">
              <span className="block text-xs text-gray-500">Email us</span>
              <span className="block font-medium text-gray-900">
                support@voteitup.com
              </span>
            </span>
          </a>

          <div className="mt-8 space-y-5">
            {quickFacts.map((fact) => (
              <div key={fact.title} className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100">
                  <FontAwesomeIcon icon={fact.icon} className="w-3.5 h-3.5 text-indigo-600" />
                </span>
                <div>
                  <p className="font-medium text-gray-900">{fact.title}</p>
                  <p className="text-sm text-gray-600">{fact.description}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={150}>
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-xl p-8 space-y-6"
        >
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700"
            >
              Name
            </label>
            <input
              type="text"
              id="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 p-3 block w-full rounded-xl border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              placeholder="Your Name"
            />
          </div>
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              Email
            </label>
            <input
              type="email"
              id="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block p-3 w-full rounded-xl border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              placeholder="Your Email"
            />
          </div>
          <div>
            <label
              htmlFor="message"
              className="block text-sm font-medium text-gray-700"
            >
              Message
            </label>
            <textarea
              id="message"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1 p-3 block w-full rounded-xl border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              placeholder="Your Message"
            ></textarea>
          </div>

          {status === "sent" && (
            <p className="text-sm text-green-700" role="status">
              Thanks — we&apos;ll get back to you soon.
            </p>
          )}
          {status === "error" && (
            <p className="text-sm text-red-600" role="alert">
              Something went wrong. Please try again.
            </p>
          )}

          <button
            type="submit"
            disabled={status === "sending"}
            className="w-full bg-indigo-600 text-white py-3 rounded-full shadow-md hover:bg-indigo-700 active:scale-95 disabled:opacity-60 disabled:active:scale-100 transition-all"
          >
            {status === "sending" ? "Sending..." : "Send Message"}
          </button>
        </form>
        </Reveal>
      </div>
    </section>
  );
};
