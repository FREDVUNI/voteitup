"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Info } from "lucide-react";
import { apiFetch, ApiError } from "../../../lib/api";
import { Campaign, CampaignStatus } from "../../../lib/types";
import { useAuth } from "../../../context/AuthContext";

const inputClass =
  "mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500";
const labelClass = "block text-sm font-semibold text-gray-700";

export default function NewCampaignPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<CampaignStatus>("DRAFT");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && user?.role !== "SCHOOL_ADMIN") {
      router.replace("/dashboard/campaigns");
    }
  }, [isLoading, user, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Please enter a campaign title.");
      return;
    }
    if (startsAt && endsAt && endsAt < startsAt) {
      setError("End date can't be before the start date.");
      return;
    }

    setIsSubmitting(true);
    try {
      const campaign = await apiFetch<Campaign>("/campaigns", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          status,
          startsAt: startsAt || undefined,
          endsAt: endsAt || undefined,
        }),
      });
      router.replace(`/dashboard/campaigns/${campaign.slug}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full px-4 sm:px-6 md:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
          Campaigns
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">New Campaign</h1>
      </div>
      <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="card-surface p-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <div className="md:col-span-2 xl:col-span-3">
            <label className={labelClass}>Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError(null);
              }}
              className={inputClass}
              placeholder="Student Council Elections 2026"
            />
          </div>
          <div className="md:col-span-2 xl:col-span-3">
            <label className={labelClass}>Description</label>
            <textarea
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setError(null);
              }}
              rows={3}
              className={inputClass}
              placeholder="What is this campaign about?"
            />
          </div>
          <div>
            <label className={labelClass}>Status</label>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as CampaignStatus);
                setError(null);
              }}
              className={inputClass}
            >
              <option value="DRAFT">Draft</option>
              <option value="ACTIVE">Active</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Starts</label>
            <input
              type="date"
              value={startsAt}
              onChange={(e) => {
                setStartsAt(e.target.value);
                setError(null);
              }}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Ends</label>
            <input
              type="date"
              value={endsAt}
              onChange={(e) => {
                setEndsAt(e.target.value);
                setError(null);
              }}
              className={inputClass}
            />
          </div>
        </div>

        {error && (
          <p className="mt-5 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <div className="mt-6 flex gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-gradient disabled:opacity-60 text-white font-semibold rounded-lg px-4 py-2.5 text-sm transition-transform hover:-translate-y-0.5"
          >
            {isSubmitting ? "Creating..." : "Create Campaign"}
          </button>
        </div>
      </form>

      <div className="bg-indigo-50 border border-indigo-100 p-6">
        <div className="flex items-center gap-2 text-indigo-900">
          <Info className="h-4 w-4" />
          <h3 className="text-sm font-semibold">Creating a campaign</h3>
        </div>
        <ul className="mt-3 space-y-2 text-sm text-indigo-900/80 list-disc list-inside">
          <li>A campaign can hold multiple polls — group related elections together.</li>
          <li>Voters can only cast votes while the status is Active.</li>
          <li>Start and end dates are optional reminders — they don&apos;t automatically open or close voting.</li>
          <li>You can add more polls any time after creating the campaign.</li>
        </ul>
      </div>
      </div>
    </div>
  );
}
