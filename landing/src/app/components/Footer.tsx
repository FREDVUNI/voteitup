import React from "react";
import Link from "next/link";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFacebook,
  faTwitter,
  faInstagram,
} from "@fortawesome/free-brands-svg-icons";

export const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="h-1 w-full bg-gradient-to-r from-indigo-600 via-purple-500 to-indigo-600" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2">
            <Image
              src="/images/logo-icon.png"
              alt="VoteItUp logo"
              width={28}
              height={28}
              className="h-7 w-7"
            />
            <h3 className="text-lg font-bold">VoteItUp</h3>
          </div>
          <p className="mt-2 text-gray-400">
            Engage your audience with interactive polls.
          </p>
        </div>
        <div>
          <h4 className="font-bold">Quick Links</h4>
          <ul className="mt-2 space-y-2">
            <li>
              <Link href="/" className="hover:underline">
                Home
              </Link>
            </li>
            <li>
              <a href="#features" className="hover:underline">
                Features
              </a>
            </li>
            <li>
              <a href="#pricing" className="hover:underline">
                Pricing
              </a>
            </li>
            <li>
              <a href="#contact" className="hover:underline">
                Contact us
              </a>
            </li>
            <li>
              <Link href="/terms" className="hover:underline">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:underline">
                Privacy Policy
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold">Contact</h4>
          <p className="mt-2 text-gray-400">Email: support@voteitup.com</p>
        </div>
        <div>
          <h4 className="font-bold">Follow Us</h4>
          <div className="mt-2 flex gap-4">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="VoteItUp on Facebook"
              title="VoteItUp on Facebook"
              className="text-gray-400 hover:text-indigo-400 transition"
            >
              <FontAwesomeIcon icon={faFacebook} className="w-5 h-5" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="VoteItUp on Twitter"
              title="VoteItUp on Twitter"
              className="text-gray-400 hover:text-indigo-400 transition"
            >
              <FontAwesomeIcon icon={faTwitter} className="w-5 h-5" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="VoteItUp on Instagram"
              title="VoteItUp on Instagram"
              className="text-gray-400 hover:text-indigo-400 transition"
            >
              <FontAwesomeIcon icon={faInstagram} className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 pb-24 border-t border-white/10 text-center text-gray-400">
        &copy; {new Date().getFullYear()} VoteItUp. All rights reserved.
      </div>
    </footer>
  );
};
