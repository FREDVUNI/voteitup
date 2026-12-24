"use client";

import { useState } from "react";
import { Bell, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useMessages } from "../../context/MessagesContext";
import VoterThread from "./VoterThread";
import VoterPeopleInbox from "./VoterPeopleInbox";
import AdminInbox from "./AdminInbox";

type VoterTab = "admin" | "voters";

function NotificationPrompt() {
  const { notificationsEnabled, requestNotificationPermission } = useMessages();
  const [dismissed, setDismissed] = useState(false);

  if (notificationsEnabled || dismissed) return null;
  if (typeof window !== "undefined" && !("Notification" in window)) return null;

  return (
    <div className="flex items-center justify-between gap-3 border border-indigo-100 bg-indigo-50 px-4 py-2.5 text-sm">
      <div className="flex items-center gap-2 text-indigo-900">
        <Bell className="h-4 w-4 shrink-0" />
        <span>Get notified here when a new message arrives.</span>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <button
          onClick={requestNotificationPermission}
          className="font-semibold text-indigo-700 hover:underline"
        >
          Enable notifications
        </button>
        <button
          onClick={() => setDismissed(true)}
          aria-label="Dismiss"
          title="Dismiss"
          className="text-indigo-400 hover:text-indigo-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  const { user } = useAuth();
  const [voterTab, setVoterTab] = useState<VoterTab>("admin");

  const isAdmin = user?.role === "SCHOOL_ADMIN";

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
          Messages
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          {isAdmin ? "Voter Messages" : "Messages"}
        </h1>
      </div>

      <NotificationPrompt />

      {isAdmin ? (
        <AdminInbox />
      ) : (
        <div className="space-y-4">
          <div className="inline-flex rounded-lg bg-gray-100 p-1">
            <button
              onClick={() => setVoterTab("admin")}
              className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                voterTab === "admin"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              School Admin
            </button>
            <button
              onClick={() => setVoterTab("voters")}
              className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                voterTab === "voters"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Voters
            </button>
          </div>
          {voterTab === "admin" ? <VoterThread /> : <VoterPeopleInbox />}
        </div>
      )}
    </div>
  );
}
