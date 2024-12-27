import Head from "next/head";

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
        <link rel="icon" href="/images/logo.png" />
      </Head>
    </div>
  );
}
