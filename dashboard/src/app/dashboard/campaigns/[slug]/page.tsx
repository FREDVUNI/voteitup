"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch, ApiError } from "../../../lib/api";
import { CampaignDetail, CampaignStatus } from "../../../lib/types";
import { useAuth } from "../../../context/AuthContext";
import StatusBadge from "../../../components/StatusBadge";
import PageLoader from "../../../components/Spinner";
import VennDiagram from "../../../components/VennDiagram";
import PollCard from "./PollCard";

interface Participation {
  pollA: string;
  pollB: string;
  onlyA: number;
  onlyB: number;
  both: number;
}

export default function CampaignDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const isAdmin = user?.role === "SCHOOL_ADMIN";

  const [campaign, setCampaign] = useState<CampaignDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [participation, setParticipation] = useState<Participation | null>(null);

  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);

  function load() {
    apiFetch<CampaignDetail>(`/campaigns/slug/${slug}`)
      .then(setCampaign)
      .catch(() => setError("Could not load this campaign."));
  }

  useEffect(load, [slug]);

  useEffect(() => {
    if (!isAdmin || !campaign || campaign.polls.length !== 2) {
      setParticipation(null);
      return;
    }
    apiFetch<Participation | null>(`/campaigns/${campaign.id}/participation`)
      .then(setParticipation)
      .catch(() => setParticipation(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, campaign?.id, campaign?.polls.length]);

  function updateOption(index: number, value: string) {
    setOptions((prev) => prev.map((o, i) => (i === index ? value : o)));
  }

  async function handleAddPoll(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const cleanOptions = options.map((o) => o.trim()).filter(Boolean);
    if (cleanOptions.length < 2) {
      setFormError("Add at least 2 options.");
      return;
    }
    setIsSubmitting(true);
    try {
      await apiFetch(`/campaigns/${campaign?.id}/polls`, {
        method: "POST",
        body: JSON.stringify({ question, options: cleanOptions }),
      });
      setQuestion("");
      setOptions(["", ""]);
      load();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not create poll");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleStatusChange(status: CampaignStatus) {
    setStatusSaving(true);
    try {
      await apiFetch(`/campaigns/${campaign?.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      load();
    } catch {
      setError("Could not update campaign status.");
    } finally {
      setStatusSaving(false);
    }
  }

  function handleVoted(pollId: number, optionId: number) {
    setCampaign((prev) =>
      prev
        ? {
            ...prev,
            polls: prev.polls.map((poll) =>
              poll.id !== pollId
                ? poll
                : {
                    ...poll,
                    myVoteOptionId: optionId,
                    options: poll.options.map((o) =>
                      o.id === optionId
                        ? { ...o, _count: { votes: (o._count?.votes ?? 0) + 1 } }
                        : o,
                    ),
                  },
            ),
          }
        : prev,
    );
  }

  if (error) {
    return <p className="w-full px-4 sm:px-6 md:px-8 text-red-600">{error}</p>;
  }
  if (!campaign) {
    return <PageLoader label="Loading campaign..." />;
  }

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 space-y-6">
      <div className="card-surface p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
              Campaign
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              {campaign.title}
            </h1>
            {campaign.description && (
              <p className="mt-1 text-gray-600">{campaign.description}</p>
            )}
          </div>
          <StatusBadge status={campaign.status} />
        </div>

        {isAdmin && (
          <div className="mt-4 flex items-center gap-2">
            <label className="text-sm text-gray-500">Status:</label>
            <select
              value={campaign.status}
              disabled={statusSaving}
              onChange={(e) => handleStatusChange(e.target.value as CampaignStatus)}
              className="text-sm rounded-md border border-gray-300 px-2 py-1"
            >
              <option value="DRAFT">Draft</option>
              <option value="ACTIVE">Active</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
        )}
      </div>

      <div className={`grid grid-cols-1 gap-6 ${isAdmin ? "lg:grid-cols-3" : ""}`}>
        <div
          className={`card-surface p-6 ${
            isAdmin ? "lg:col-span-2" : ""
          }`}
        >
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
            Polls
          </h2>
          {campaign.polls.length === 0 ? (
            <p className="text-gray-500 text-sm">
              No polls yet{isAdmin ? " — add one on the right." : "."}
            </p>
          ) : (
            <div className="space-y-4">
              {campaign.polls.map((poll) => (
                <PollCard
                  key={poll.id}
                  poll={poll}
                  campaignIsActive={campaign.status === "ACTIVE"}
                  onVoted={handleVoted}
                />
              ))}
            </div>
          )}
        </div>

        {isAdmin && (
          <div className="card-surface p-6 h-fit">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
              Add a Poll
            </h2>
            <form onSubmit={handleAddPoll} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Question
                </label>
                <input
                  type="text"
                  required
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                  placeholder="Who should be the next class president?"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Options
                </label>
                {options.map((option, index) => (
                  <input
                    key={index}
                    type="text"
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                  />
                ))}
                <button
                  type="button"
                  onClick={() => setOptions((prev) => [...prev, ""])}
                  className="text-sm text-indigo-600 hover:underline"
                >
                  + Add another option
                </button>
              </div>

              {formError && <p className="text-sm text-red-600">{formError}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full btn-gradient disabled:opacity-60 text-white font-semibold rounded-lg px-4 py-2.5 transition-transform hover:-translate-y-0.5"
              >
                {isSubmitting ? "Adding..." : "Add Poll"}
              </button>
            </form>
          </div>
        )}
      </div>

      {participation && (
        <div className="card-surface p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
            Voter Overlap
          </h2>
          <VennDiagram
            labelA={participation.pollA}
            labelB={participation.pollB}
            onlyA={participation.onlyA}
            onlyB={participation.onlyB}
            both={participation.both}
          />
        </div>
      )}
    </div>
  );
}
