"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Info, Tag } from "lucide-react";
import { apiFetch, ApiError } from "../../../../../lib/api";
import { Plan } from "../../../../../lib/types";
import { useAuth } from "../../../../../context/AuthContext";
import PageLoader from "../../../../../components/Spinner";

const inputClass =
  "mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500";
const labelClass = "block text-sm font-semibold text-gray-700";

export default function EditPlanPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [plan, setPlan] = useState<Plan | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [interval, setInterval] = useState<"month" | "year">("month");
  const [description, setDescription] = useState("");
  const [features, setFeatures] = useState([""]);
  const [isPopular, setIsPopular] = useState(false);
  const [isDefault, setIsDefault] = useState(false);
  const [maxVoters, setMaxVoters] = useState("");
  const [maxActiveCampaigns, setMaxActiveCampaigns] = useState("");
  const [blogEnabled, setBlogEnabled] = useState(true);
  const [messagingEnabled, setMessagingEnabled] = useState(true);
  const [sortOrder, setSortOrder] = useState("0");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && user?.role !== "SUPER_ADMIN") {
      router.replace("/dashboard");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    apiFetch<Plan[]>("/plans")
      .then((plans) => {
        const found = plans.find((p) => p.id === Number(id));
        if (!found) {
          setError("Plan not found.");
          return;
        }
        setPlan(found);
        setName(found.name);
        setPrice((found.priceCents / 100).toString());
        setInterval(found.interval);
        setDescription(found.description ?? "");
        setFeatures(found.features.length ? found.features : [""]);
        setIsPopular(found.isPopular);
        setIsDefault(found.isDefault);
        setMaxVoters(found.maxVoters === null ? "" : found.maxVoters.toString());
        setMaxActiveCampaigns(
          found.maxActiveCampaigns === null
            ? ""
            : found.maxActiveCampaigns.toString(),
        );
        setBlogEnabled(found.blogEnabled);
        setMessagingEnabled(found.messagingEnabled);
        setSortOrder(found.sortOrder.toString());
      })
      .catch(() => setError("Could not load this plan."));
  }, [id]);

  function updateFeature(index: number, value: string) {
    setFeatures((prev) => prev.map((f, i) => (i === index ? value : f)));
  }

  function removeFeature(index: number) {
    setFeatures((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Please enter a plan name.");
      return;
    }
    const priceNumber = Number(price);
    if (!price.trim() || Number.isNaN(priceNumber) || priceNumber < 0) {
      setError("Please enter a valid price.");
      return;
    }

    setIsSubmitting(true);
    try {
      await apiFetch(`/plans/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          priceCents: Math.round(priceNumber * 100),
          interval,
          description: description.trim() || undefined,
          features: features.map((f) => f.trim()).filter(Boolean),
          isPopular,
          isDefault,
          maxVoters: maxVoters.trim() === "" ? null : Number(maxVoters),
          maxActiveCampaigns:
            maxActiveCampaigns.trim() === ""
              ? null
              : Number(maxActiveCampaigns),
          blogEnabled,
          messagingEnabled,
          sortOrder: Number(sortOrder) || 0,
        }),
      });
      router.replace("/dashboard/admin/pricing");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save plan");
      setIsSubmitting(false);
    }
  }

  if (!plan && !error) {
    return <PageLoader label="Loading plan..." />;
  }

  return (
    <div className="w-full px-4 sm:px-6 md:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
          Super Admin
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Edit Plan</h1>
      </div>

      <div className="space-y-6">
      <div className="card-surface overflow-hidden">
        <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50">
            <Tag className="h-4 w-4 text-indigo-600" />
          </span>
          <h2 className="text-sm font-semibold text-gray-900">Plan Details</h2>
        </div>

        {plan && (
          <form onSubmit={handleSubmit} noValidate className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              <div>
                <label className={labelClass}>Plan name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError(null);
                  }}
                  className={inputClass}
                  placeholder="Pro"
                />
              </div>
              <div>
                <label className={labelClass}>Price (USD)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    setError(null);
                  }}
                  className={inputClass}
                  placeholder="29"
                />
              </div>
              <div>
                <label className={labelClass}>Billing interval</label>
                <select
                  value={interval}
                  onChange={(e) => {
                    setInterval(e.target.value as "month" | "year");
                    setError(null);
                  }}
                  className={inputClass}
                >
                  <option value="month">Monthly</option>
                  <option value="year">Yearly</option>
                </select>
              </div>

              <div className="md:col-span-2 xl:col-span-3">
                <label className={labelClass}>Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setError(null);
                  }}
                  className={inputClass}
                  placeholder="For growing schools running multiple campaigns"
                />
              </div>

              <div className="md:col-span-2 xl:col-span-3">
                <label className={labelClass}>Features</label>
                <div className="mt-1.5 space-y-2">
                  {features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={feature}
                        onChange={(e) => updateFeature(index, e.target.value)}
                        placeholder={`Feature ${index + 1}`}
                        className="block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      />
                      {features.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeFeature(index)}
                          className="text-sm text-gray-400 hover:text-red-600"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setFeatures((prev) => [...prev, ""])}
                    className="text-sm text-indigo-600 hover:underline"
                  >
                    + Add another feature
                  </button>
                </div>
              </div>

              <div>
                <label className={labelClass}>Max voters</label>
                <input
                  type="number"
                  min="0"
                  value={maxVoters}
                  onChange={(e) => setMaxVoters(e.target.value)}
                  className={inputClass}
                  placeholder="Unlimited"
                />
                <p className="mt-1.5 text-xs text-gray-400">
                  Leave blank for unlimited voters.
                </p>
              </div>
              <div>
                <label className={labelClass}>Max active campaigns</label>
                <input
                  type="number"
                  min="0"
                  value={maxActiveCampaigns}
                  onChange={(e) => setMaxActiveCampaigns(e.target.value)}
                  className={inputClass}
                  placeholder="Unlimited"
                />
                <p className="mt-1.5 text-xs text-gray-400">
                  Leave blank for unlimited active campaigns.
                </p>
              </div>
              <div>
                <label className={labelClass}>Sort order</label>
                <input
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className={inputClass}
                  placeholder="0"
                />
                <p className="mt-1.5 text-xs text-gray-400">
                  Lower numbers show first on the pricing page.
                </p>
              </div>

              <div className="md:col-span-2 xl:col-span-3 flex flex-wrap items-center gap-x-6 gap-y-3 pt-2">
                <div className="flex items-center gap-2">
                  <input
                    id="isPopular"
                    type="checkbox"
                    checked={isPopular}
                    onChange={(e) => setIsPopular(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="isPopular" className="text-sm font-medium text-gray-700">
                    Highlight as &ldquo;Popular&rdquo;
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    id="isDefault"
                    type="checkbox"
                    checked={isDefault}
                    onChange={(e) => setIsDefault(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="isDefault" className="text-sm font-medium text-gray-700">
                    Default plan for new schools
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    id="blogEnabled"
                    type="checkbox"
                    checked={blogEnabled}
                    onChange={(e) => setBlogEnabled(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="blogEnabled" className="text-sm font-medium text-gray-700">
                    Blog enabled
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    id="messagingEnabled"
                    type="checkbox"
                    checked={messagingEnabled}
                    onChange={(e) => setMessagingEnabled(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="messagingEnabled" className="text-sm font-medium text-gray-700">
                    Messaging enabled
                  </label>
                </div>
              </div>
            </div>

            {error && (
              <p className="mt-5 text-sm text-red-600" role="alert">
                {error}
              </p>
            )}

            <div className="mt-6 flex items-center gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-gradient disabled:opacity-60 text-white font-semibold rounded-lg px-4 py-2.5 text-sm transition-transform hover:-translate-y-0.5"
              >
                {isSubmitting ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => router.replace("/dashboard/admin/pricing")}
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {error && !plan && <p className="text-sm text-red-600 px-6 py-4">{error}</p>}
      </div>

      <div className="bg-indigo-50 border border-indigo-100 p-6">
        <div className="flex items-center gap-2 text-indigo-900">
          <Info className="h-4 w-4" />
          <h3 className="text-sm font-semibold">Managing plans</h3>
        </div>
        <ul className="mt-3 space-y-2 text-sm text-indigo-900/80 list-disc list-inside">
          <li>Changes here go live immediately on the public pricing page.</li>
          <li>Sort order controls left-to-right position — lower numbers show first.</li>
          <li>Mark one plan &ldquo;Popular&rdquo; to highlight it with a badge.</li>
          <li>Features are shown as a checklist on the pricing card.</li>
          <li>
            Only one plan can be the default — marking this one unmarks any
            other. Every new school starts on the default plan.
          </li>
          <li>
            Voter and active-campaign limits, and the Blog/Messaging toggles,
            are enforced for schools on this plan.
          </li>
        </ul>
      </div>
      </div>
    </div>
  );
}
