import Head from "next/head";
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

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Meta Information */}
      <Head>
        <title>VoteItUp - Seamless School Campaigns</title>
        <meta
          name="description"
          content="Empowering schools with seamless campaign and voting management."
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
        <Link
          href="/"
          className="flex items-center justify-center lg:justify-start gap-2"
        >
          <Image src="/images/logo.png" alt="logo" width={32} height={32} />
          <span className="hidden lg:block font-bold">voteItUp</span>
        </Link>{" "}
      </Head>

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
