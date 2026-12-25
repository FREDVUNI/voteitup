"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import PageLoader from "../components/Spinner";
import AnnouncementBanner from "../components/AnnouncementBanner";
import Link from "next/link";
import { useAuth } from "../context/AuthContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { isAuthenticated, isLoading, user, school } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex h-screen items-center justify-center bg-app-wash">
        <PageLoader label="Loading..." />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-app-wash">
      <Sidebar
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
      />
      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        <Topbar onOpenSidebar={() => setIsSidebarOpen(true)} />
        <AnnouncementBanner />
        {user?.role === "SCHOOL_ADMIN" && school?.isExpired && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 md:px-8 py-2.5">
            <p className="text-sm text-amber-800">
              Your trial has ended — you&apos;re back on the Free plan.{" "}
              <Link href="/dashboard/support" className="font-semibold underline underline-offset-2 hover:text-amber-900">
                Contact support
              </Link>{" "}
              to keep your previous plan&apos;s features.
            </p>
          </div>
        )}
        <main className="flex-1 relative z-0 overflow-y-auto focus:outline-none">
          <div className="py-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
