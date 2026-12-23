"use client";

import { useState } from "react";
import { apiFetch, ApiError } from "../../../lib/api";
import { Poll } from "../../../lib/types";
import { useAuth } from "../../../context/AuthContext";

export default function PollCard({
  poll,
  campaignIsActive,
  onVoted,
}: {
  poll: Poll;
  campaignIsActive: boolean;
  onVoted: (pollId: number, optionId: number) => void;
}) {
  const { user } = useAuth();
  const [isVoting, setIsVoting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalVotes = poll.options.reduce(
    (sum, o) => sum + (o._count?.votes ?? 0),
    0,
  );

  const isVoter = user?.role === "VOTER";
  const hasVoted = poll.myVoteOptionId != null;
  const showBallot = isVoter && campaignIsActive && !hasVoted;

  async function castVote(optionId: number) {
    setError(null);
    setIsVoting(true);
    try {
      await apiFetch(`/polls/${poll.id}/vote`, {
        method: "POST",
        body: JSON.stringify({ optionId }),
      });
      onVoted(poll.id, optionId);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not cast vote");
    } finally {
      setIsVoting(false);
    }
  }

  return (
    <div className="border border-indigo-100 bg-indigo-50/20 rounded-lg p-4">
      <p className="font-medium text-gray-900">{poll.question}</p>

      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}

      {showBallot ? (
        <div className="mt-3 flex flex-col gap-2">
          {poll.options.map((option) => (
            <button
              key={option.id}
              disabled={isVoting}
              onClick={() => castVote(option.id)}
              className="text-left px-3 py-2 rounded-md border border-indigo-200 text-indigo-700 hover:bg-indigo-50 disabled:opacity-60 transition"
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          {isVoter && hasVoted && (
            <p className="text-xs text-green-700 mb-1">
              You voted for{" "}
              {poll.options.find((o) => o.id === poll.myVoteOptionId)?.label}
            </p>
          )}
          {isVoter && !campaignIsActive && !hasVoted && (
            <p className="text-xs text-gray-500 mb-1">
              Voting isn&apos;t open for this campaign.
            </p>
          )}
          {poll.options.map((option) => {
            const votes = option._count?.votes ?? 0;
            const pct = totalVotes === 0 ? 0 : Math.round((votes / totalVotes) * 100);
            const isMine = option.id === poll.myVoteOptionId;
            return (
              <div key={option.id}>
                <div className="flex justify-between text-sm text-gray-700">
                  <span>
                    {option.label}
                    {isMine && " (your vote)"}
                  </span>
                  <span className="text-gray-500">
                    {votes} vote{votes === 1 ? "" : "s"} · {pct}%
                  </span>
                </div>
                <div className="mt-1 h-2 rounded bg-gray-100 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
          <p className="text-xs text-gray-400 pt-1">{totalVotes} total votes</p>
        </div>
      )}
    </div>
  );
}
