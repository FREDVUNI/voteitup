"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Megaphone, X } from "lucide-react";
import { apiFetch } from "../lib/api";
import { Announcement } from "../lib/types";
import { useAuth } from "../context/AuthContext";

const BODY_PREVIEW_LENGTH = 120;

function previewBody(body: string): string {
  if (body.length <= BODY_PREVIEW_LENGTH) return body;
  return `${body.slice(0, BODY_PREVIEW_LENGTH).trimEnd()}…`;
}

export default function AnnouncementBanner() {
  const { isAuthenticated } = useAuth();
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    apiFetch<Announcement[]>("/announcements")
      .then((items) => {
        const next = items.find((a) => !a.isDismissed && !a.isMine) ?? null;
        setAnnouncement(next);
      })
      .catch(() => {});
  }, [isAuthenticated]);

  if (!announcement) return null;

  async function handleDismiss() {
    if (!announcement) return;
    const id = announcement.id;
    setAnnouncement(null);
    try {
      await apiFetch(`/announcements/${id}/dismiss`, { method: "POST" });
    } catch {
      // Best-effort: if this fails the banner just reappears on next load.
    }
  }

  return (
    <div className="bg-indigo-50 border-b border-indigo-100 px-4 sm:px-6 md:px-8 py-2.5">
      <div className="flex items-start gap-2.5">
        <Megaphone className="h-4 w-4 shrink-0 mt-0.5 text-indigo-600" />
        <p className="flex-1 text-sm text-indigo-900">
          <span className="font-semibold">{announcement.title}:</span>{" "}
          <span className="text-indigo-800">
            {previewBody(announcement.body)}
          </span>{" "}
          <Link
            href="/dashboard/announcements"
            className="font-semibold underline underline-offset-2 hover:text-indigo-950"
          >
            View all
          </Link>
        </p>
        <button
          onClick={handleDismiss}
          aria-label="Dismiss announcement"
          title="Dismiss announcement"
          className="shrink-0 text-indigo-400 hover:text-indigo-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
