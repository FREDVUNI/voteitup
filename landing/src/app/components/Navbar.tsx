"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const offset = window.scrollY;
      setScrolled(offset > 50);
      if (offset > 50) {
        document.documentElement.style.scrollBehavior = "smooth";
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition duration-300 ${
        scrolled ? "bg-white shadow-sm" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center py-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 text-2xl font-bold">
          <Image src="/images/logo.png" alt="logo" width={32} height={32} />
          <span className={scrolled ? "text-gray-800" : "text-white"}>
            VoteItUp
          </span>
        </Link>

        {/*  Desktop Menu */}
        <div className="hidden md:flex space-x-6">
          <Link
            href="/"
            className={`${
              scrolled ? "text-gray-800" : "text-white"
            } hover:text-blue-500`}
          >
            Home
          </Link>
          <Link
            href="#features"
            className={`${
              scrolled ? "text-gray-800" : "text-white"
            } hover:text-blue-500`}
          >
            Features
          </Link>
          <Link
            href="#pricing"
            className={`${
              scrolled ? "text-gray-800" : "text-white"
            } hover:text-blue-500`}
          >
            Pricing
          </Link>
          <Link
            href="#contact"
            className={`${
              scrolled ? "text-gray-800" : "text-white"
            } hover:text-blue-500`}
          >
            Contact
          </Link>
          <Link
            href="/dashboard"
            className="px-4 py-1 text-base rounded-sm text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Login
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={scrolled ? "text-gray-800" : "text-white"}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16m-7 6h7"
              />
            </svg>
          </button>
        </div>
      </div>

      {/*  Mobile Dropdown */}
      {isOpen && (
        <div className="md:hidden bg-white shadow-lg">
          <ul className="flex flex-col space-y-4 py-4 px-4">
            <li>
              <Link href="/" className="text-gray-800 hover:text-blue-500">
                Home
              </Link>
            </li>
            <li>
              <Link
                href="#features"
                className="text-gray-800 hover:text-blue-500"
              >
                Features
              </Link>
            </li>
            <li>
              <Link
                href="#pricing"
                className="text-gray-800 hover:text-blue-500"
              >
                Pricing
              </Link>
            </li>
            <li>
              <Link
                href="#contact"
                className="text-gray-800 hover:text-blue-500"
              >
                Contact
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard"
                className="px-4 py-1 rounded-sm text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Login
              </Link>
            </li>
          </ul>
        </div>
      )}
    </nav>
  );
};
