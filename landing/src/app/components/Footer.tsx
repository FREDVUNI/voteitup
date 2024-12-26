import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { motion } from "framer-motion";
import {
  faFacebook,
  faTwitter,
  faInstagram,
} from "@fortawesome/free-brands-svg-icons";

type Props = {};

export const Footer = (props: Props) => {
  return (
    <footer className="bg-gray-900 text-white py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-lg font-bold">VoteItUp</h3>
          <p className="mt-2 text-gray-400">
            Engage your audience with interactive polls.
          </p>
        </div>
        <div>
          <h4 className="font-bold">Quick Links</h4>
          <ul className="mt-2 space-y-2">
            <li>
              <a href="#" className="hover:underline">
                Home
              </a>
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
          </ul>
        </div>
        <div>
          <h4 className="font-bold">Contact</h4>
          <p className="mt-2 text-gray-400">Email: support@voteitup.com</p>
        </div>
        <div>
          <h4 className="font-bold">Follow Us</h4>
          <p className="mt-2 text-gray-400">Social links here</p>
          <ul className="mt-2 space-y-2">
            <li className="w-10 h-10">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                <FontAwesomeIcon icon={faFacebook} className="mr-2" />
              </a>
            </li>
            <li className="w-10 h-10">
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                <FontAwesomeIcon icon={faTwitter} className="mr-2" />
              </a>
            </li>
            <li className="w-10 h-10">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                <FontAwesomeIcon icon={faInstagram} className="mr-2" />
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="mt-8 text-center text-gray-400">
        &copy; {new Date().getFullYear()} VoteItUp. All rights reserved.
      </div>
    </footer>
  );
};
