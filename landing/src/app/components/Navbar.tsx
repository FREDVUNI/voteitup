"use client";

import React, { useState, useEffect } from "react";

type Props = {};

export const Navbar = (props: Props) => {
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const offset = window.scrollY;
      if (offset > 50) {
        setScrolled(true);
        document.documentElement.style.scrollBehavior = "smooth";
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition duration-300 ${
        scrolled ? "bg-white shadow-sm" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center py-4">
        <div
          className={`text-2xl font-bold ${
            scrolled ? "text-gray-800" : "text-white"
          }`}
        >
          VoteItUp
        </div>
        <div className="hidden md:flex space-x-6">
          <a
            href="#"
            className={`hover:text-blue-500 ${
              scrolled ? "text-gray-800" : "text-white"
            }`}
          >
            Home
          </a>
          <a
            href="#features"
            className={`hover:text-blue-500 ${
              scrolled ? "text-gray-800" : "text-white"
            }`}
          >
            Features
          </a>
          <a
            href="#pricing"
            className={`hover:text-blue-500 ${
              scrolled ? "text-gray-800" : "text-white"
            }`}
          >
            Pricing
          </a>
          <a
            href="#contact"
            className={`hover:text-blue-500 ${
              scrolled ? "text-gray-800" : "text-white"
            }`}
          >
            Contact
          </a>
          <a
            href="/dashboard"
            className={`px-4 border border-transparent text-base font-small rounded-sm text-white bg-indigo-600 hover:bg-indigo-700 ${
              scrolled ? "text-gray-800" : "text-white"
            }`}
          >
            Login
          </a>
        </div>
        <div className="md:hidden">
          <button
            onClick={toggleMenu}
            className={`focus:outline-none ${
              scrolled ? "text-gray-800" : "text-white"
            }`}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16m-7 6h7"
              ></path>
            </svg>
          </button>
        </div>
      </div>
      {isOpen && (
        <div className="md:hidden bg-white shadow-lg">
          <ul className="flex flex-col space-y-4 py-4 px-4">
            <li>
              <a href="#" className="text-gray-800 hover:text-blue-500">
                Home
              </a>
            </li>
            <li>
              <a href="#features" className="text-gray-800 hover:text-blue-500">
                Features
              </a>
            </li>
            <li>
              <a href="#pricing" className="text-gray-800 hover:text-blue-500">
                Pricing
              </a>
            </li>
            <li>
              <a href="#contact" className="text-gray-800 hover:text-blue-500">
                Contact
              </a>
            </li>
            <li>
              <a
                href="/dashboard"
                className="px-4 py-1 border border-transparent text-base font-small rounded-sm text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Login
              </a>
            </li>
          </ul>
        </div>
      )}
    </nav>
  );
};
