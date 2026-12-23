"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import SchoolSupportThread from "./SchoolSupportThread";
import SupportInbox from "./SupportInbox";

export default function SupportPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  useEffect(() => {
    if (!isLoading && user?.role === "VOTER") {
      router.replace("/dashboard");
    }
  }, [isLoading, user, router]);

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
          Support
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          {isSuperAdmin ? "School Support" : "VoteItUp Support"}
        </h1>
      </div>

      {isSuperAdmin ? <SupportInbox /> : <SchoolSupportThread />}
    </div>
  );
}
