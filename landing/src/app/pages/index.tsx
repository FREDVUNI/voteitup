import Link from "next/link";
import Image from "next/image";
import { Navbar } from "../components/Navbar";
import { Hero } from "../components/Hero";
import { Features } from "../components/Features";
import { Pricing } from "../components/Pricing";
import { Footer } from "../components/Footer";
import { HowItWorks } from "../components/HowItWorks";
import { About } from "../components/About";
import { CTA } from "../components/CTA";
import { Contact } from "../components/Contact";

export const metadata = {
  title: "VoteItUp - Seamless School Campaigns",
  description:
    "Empowering schools with seamless campaign and voting management.",
};

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Hero />
      <HowItWorks />
      <Features />
      <About />
      <Pricing />
      <CTA />
      <Contact />
      <Footer />
    </div>
  );
}
