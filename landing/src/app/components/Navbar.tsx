"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { DASHBOARD_URL, LOGIN_URL, REGISTER_URL } from "../lib/config";
import { useIsLoggedIn } from "../lib/useSession";

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const isLoggedIn = useIsLoggedIn();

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
      className={`fixed top-0 left-0 w-full z-50 bg-white/90 backdrop-blur-sm transition-shadow duration-300 ${
        scrolled ? "shadow-sm" : ""
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center py-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 text-2xl font-bold">
          <Image
            src="/images/logo-icon.png"
            alt="VoteItUp logo"
            width={40}
            height={40}
            className="h-10 w-10"
          />
          <span className="text-gray-800">VoteItUp</span>
        </Link>

        {/*  Desktop Menu */}
        <div className="hidden md:flex space-x-6">
          <Link
            href="/"
            className="relative text-gray-800 hover:text-indigo-600 transition-colors after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:w-0 after:bg-indigo-600 after:transition-all after:duration-300 hover:after:w-full"
          >
            Home
          </Link>
          <Link
            href="#features"
            className="relative text-gray-800 hover:text-indigo-600 transition-colors after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:w-0 after:bg-indigo-600 after:transition-all after:duration-300 hover:after:w-full"
          >
            Features
          </Link>
          <Link
            href="#pricing"
            className="relative text-gray-800 hover:text-indigo-600 transition-colors after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:w-0 after:bg-indigo-600 after:transition-all after:duration-300 hover:after:w-full"
          >
            Pricing
          </Link>
          <Link
            href="#contact"
            className="relative text-gray-800 hover:text-indigo-600 transition-colors after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:w-0 after:bg-indigo-600 after:transition-all after:duration-300 hover:after:w-full"
          >
            Contact
          </Link>
          {isLoggedIn ? (
            <a
              href={DASHBOARD_URL}
              className="px-5 py-1.5 text-base rounded-full text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all"
            >
              Go to Dashboard
            </a>
          ) : (
            <>
              <a
                href={LOGIN_URL}
                className="relative text-gray-800 hover:text-indigo-600 transition-colors after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:w-0 after:bg-indigo-600 after:transition-all after:duration-300 hover:after:w-full"
              >
                Login
              </a>
              <a
                href={REGISTER_URL}
                className="px-5 py-1.5 text-base rounded-full text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all"
              >
                Get Started
              </a>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            className="text-gray-800"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16m-7 6h7"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/*  Mobile Dropdown */}
      {isOpen && (
        <div className="md:hidden bg-white shadow-lg">
          <ul className="flex flex-col space-y-4 py-4 px-4">
            <li>
              <Link
                href="/"
                onClick={() => setIsOpen(false)}
                className="text-gray-800 hover:text-indigo-600"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="#features"
                onClick={() => setIsOpen(false)}
                className="text-gray-800 hover:text-indigo-600"
              >
                Features
              </Link>
            </li>
            <li>
              <Link
                href="#pricing"
                onClick={() => setIsOpen(false)}
                className="text-gray-800 hover:text-indigo-600"
              >
                Pricing
              </Link>
            </li>
            <li>
              <Link
                href="#contact"
                onClick={() => setIsOpen(false)}
                className="text-gray-800 hover:text-indigo-600"
              >
                Contact
              </Link>
            </li>
            {isLoggedIn ? (
              <li>
                <a
                  href={DASHBOARD_URL}
                  onClick={() => setIsOpen(false)}
                  className="inline-block px-5 py-1.5 rounded-full text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  Go to Dashboard
                </a>
              </li>
            ) : (
              <>
                <li>
                  <a
                    href={LOGIN_URL}
                    onClick={() => setIsOpen(false)}
                    className="text-gray-800 hover:text-indigo-600"
                  >
                    Login
                  </a>
                </li>
                <li>
                  <a
                    href={REGISTER_URL}
                    onClick={() => setIsOpen(false)}
                    className="inline-block px-5 py-1.5 rounded-full text-white bg-indigo-600 hover:bg-indigo-700"
                  >
                    Get Started
                  </a>
                </li>
              </>
            )}
          </ul>
        </div>
      )}
    </nav>
  );
};
