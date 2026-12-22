import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";

export const metadata = {
  title: "Privacy Policy - VoteItUp",
  description: "How VoteItUp collects, uses and protects your data.",
};

const sections = [
  {
    title: "1. Information We Collect",
    body: "When a school registers, we collect the school's name, and the name, email and password of the admin account and any voter accounts the admin creates. We also store campaigns, polls, poll options and votes cast.",
  },
  {
    title: "2. How We Use Information",
    body: "We use this information to operate the service: authenticating accounts, scoping each school's data to that school, running campaigns and polls, and tallying votes. We do not sell school or student data.",
  },
  {
    title: "3. Vote Privacy",
    body: "Individual votes are linked to a voter account only to enforce one vote per poll, and are never shown next to a student's name in results — results are shown as aggregate counts per option.",
  },
  {
    title: "4. Data Storage",
    body: "Passwords are stored hashed, never in plain text. Data is scoped per school, so one school's admins and voters cannot see another school's campaigns, polls or accounts.",
  },
  {
    title: "5. Data Retention",
    body: "We retain campaign, poll and vote data for as long as a school's account is active, so admins can refer back to past elections. A school admin can request deletion by contacting us.",
  },
  {
    title: "6. Children's Data",
    body: "VoteItUp is designed for use by schools, which may include students under 18. School admins are responsible for obtaining any consent required by their institution or jurisdiction before creating voter accounts for students.",
  },
  {
    title: "7. Contact",
    body: "Questions about this Privacy Policy can be sent to support@voteitup.com.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
        <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">
          Legal
        </p>
        <h1 className="mt-2 text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
          Privacy Policy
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
