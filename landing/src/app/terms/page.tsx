import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";

export const metadata = {
  title: "Terms of Service - VoteItUp",
  description: "The terms that govern use of VoteItUp.",
};

const sections = [
  {
    title: "1. Acceptance of Terms",
    body: "By creating an account or using VoteItUp, your school agrees to be bound by these Terms of Service. If you do not agree, please do not use the service.",
  },
  {
    title: "2. The Service",
    body: "VoteItUp lets schools register, create campaigns and polls, add voter accounts, and run elections with one vote per student per poll. We may change or improve the service over time.",
  },
  {
    title: "3. School Admin Accounts",
    body: "The school administrator who registers a school is responsible for the accuracy of campaign and poll information, and for managing voter accounts within their school in compliance with their institution's own policies.",
  },
  {
    title: "4. Voter Accounts",
    body: "Voter accounts are created by a school admin and are intended for use by the student they were created for. Each voter may cast one vote per poll; attempts to vote more than once are blocked.",
  },
  {
    title: "5. Acceptable Use",
    body: "You agree not to misuse the service: no tampering with vote counts, impersonating another student, or using the platform for anything unrelated to legitimate school campaigns and elections.",
  },
  {
    title: "6. Availability",
    body: "We aim to keep VoteItUp available and reliable, but do not guarantee uninterrupted access. We are not liable for losses arising from downtime during an active voting period.",
  },
  {
    title: "7. Changes to These Terms",
    body: "We may update these Terms from time to time. Continued use of VoteItUp after changes take effect means you accept the revised Terms.",
  },
  {
    title: "8. Contact",
    body: "Questions about these Terms can be sent to support@voteitup.com.",
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
        <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">
          Legal
        </p>
        <h1 className="mt-2 text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
          Terms of Service
        </h1>
        <p className="mt-3 text-sm text-gray-500">Last updated: December 2026</p>

        <div className="mt-10 space-y-8">
          {sections.map((section) => (
            <div key={section.title}>
              <h2 className="text-lg font-semibold text-gray-900">
                {section.title}
              </h2>
              <p className="mt-2 text-gray-600 leading-relaxed">
                {section.body}
              </p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
