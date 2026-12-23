"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Info } from "lucide-react";
import { apiFetch, ApiError } from "../../../../lib/api";
import { Campaign, CampaignStatus } from "../../../../lib/types";
import { useAuth } from "../../../../context/AuthContext";
import PageLoader from "../../../../components/Spinner";

const inputClass =
  "mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500";
const labelClass = "block text-sm font-semibold text-gray-700";

function toDateInput(value: string | null): string {
  if (!value) return "";
  return value.slice(0, 10);
}

export default function EditCampaignPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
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

  useEffect(() => {
    apiFetch<Campaign>(`/campaigns/slug/${slug}`)
      .then((c) => {
        setCampaign(c);
        setTitle(c.title);
        setDescription(c.description ?? "");
        setStatus(c.status);
        setStartsAt(toDateInput(c.startsAt));
        setEndsAt(toDateInput(c.endsAt));
      })
      .catch(() => setError("Could not load this campaign."));
  }, [slug]);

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
      await apiFetch(`/campaigns/${campaign?.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          status,
          startsAt: startsAt || undefined,
          endsAt: endsAt || undefined,
        }),
      });
      router.replace(`/dashboard/campaigns/${campaign?.slug}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
      setIsSubmitting(false);
    }
  }

  if (!campaign && !error) {
    return <PageLoader label="Loading campaign..." />;
  }

  return (
    <div className="w-full px-4 sm:px-6 md:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
          Campaigns
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Edit Campaign</h1>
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
            {isSubmitting ? "Saving..." : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="text-gray-600 hover:text-gray-800 font-medium rounded-md px-4 py-2.5 text-sm"
          >
            Cancel
          </button>
        </div>
      </form>

      <div className="bg-indigo-50 border border-indigo-100 p-6">
        <div className="flex items-center gap-2 text-indigo-900">
          <Info className="h-4 w-4" />
          <h3 className="text-sm font-semibold">Editing a campaign</h3>
        </div>
        <ul className="mt-3 space-y-2 text-sm text-indigo-900/80 list-disc list-inside">
          <li>Switching status to Active opens voting right away for this campaign&apos;s polls.</li>
          <li>Switching to Closed stops new votes but keeps existing results visible.</li>
          <li>Changing the title or description doesn&apos;t affect existing polls or votes.</li>
          <li>Start and end dates are optional reminders only.</li>
        </ul>
      </div>
      </div>
    </div>
  );
}
