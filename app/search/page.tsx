"use client";

import { useEffect, useState } from "react";
import RequestButton from "@/app/components/RequestButton";

const inputClass =
  "mt-1 w-full rounded-lg border-2 border-gray-200 p-2.5 focus:border-violet-600 focus:outline-none";
const labelClass = "text-sm font-bold text-gray-700";

type Result = {
  ride: {
    id: number;
    host: string;
    destination: string;
    pickupPoint: string;
    departFrom: string;
    departUntil: string;
    seats: number;
    totalFare: number;
  };
  scores: {
    destination: number;
    time: number;
    pickup: number;
    total: number;
    pickupKm: number | null;
  };
};

const pct = (n: number) => `${Math.round(n * 100)}%`;

export default function SearchPage() {
  const [points, setPoints] = useState<{ id: number; name: string }[]>([]);
  const [results, setResults] = useState<Result[] | null>(null);
  const [error, setError] = useState("");
  const [suggestions, setSuggestions] = useState<{ id: string; name: string }[]>([]);
  const [lastParams, setLastParams] = useState<URLSearchParams | null>(null);

  useEffect(() => {
    fetch("/api/pickup-points")
      .then((res) => res.json())
      .then(setPoints);
  }, []);

  async function runSearch(params: URLSearchParams) {
    setError("");
    setSuggestions([]);
    const res = await fetch(`/api/search?${params}`);
    if (!res.ok) {
      setError("Search failed. Check the fields and try again.");
      return;
    }
    const json = await res.json();
    if (json.needsConfirmation) {
      setLastParams(params);
      setSuggestions(json.suggestions);
      setResults(null);
      return;
    }
    setResults(json.results);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    await runSearch(
      new URLSearchParams({
        destination: String(data.get("destination")),
        pickup: String(data.get("pickup")),
        from: String(data.get("from")),
        until: String(data.get("until")),
      })
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-300 to-gray-600 p-6">
      <div className="mx-auto mt-10 max-w-2xl">
        <div className="rounded-2xl bg-white p-7 shadow-2xl">
          <h1 className="mb-5 text-2xl font-bold text-indigo-800">Find a ride</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={labelClass}>Where do you want to go?</label>
              <input name="destination" type="text" required placeholder="e.g. CCU" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Your pickup point</label>
              <select name="pickup" required defaultValue="" className={inputClass}>
                <option value="" disabled>Select a pickup point</option>
                {points.map((p) => (
                  <option key={p.id} value={p.name}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Leave from</label>
              <input name="from" type="datetime-local" required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Leave until</label>
              <input name="until" type="datetime-local" required className={inputClass} />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              className="w-full rounded-lg bg-gradient-to-br from-indigo-700 to-indigo-600 py-3 font-bold text-white hover:opacity-90"
            >
              Search
            </button>
          </form>
        </div>

        {suggestions.length > 0 && lastParams && (
          <div className="mt-6 rounded-2xl bg-white p-5 shadow-xl">
            <p className="font-bold text-indigo-800">Did you mean?</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {suggestions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    const p = new URLSearchParams(lastParams);
                    p.set("confirmed", s.id);
                    runSearch(p);
                  }}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white"
                >
                  {s.name}
                </button>
              ))}
              <button
                onClick={() => setSuggestions([])}
                className="rounded-lg bg-gray-300 px-4 py-2 text-sm font-bold text-gray-800"
              >
                None of these
              </button>
            </div>
          </div>
        )}

        {results && results.length === 0 && (
          <p className="mt-6 text-white">No matching rides found.</p>
        )}

        <div className="mt-6 space-y-4">
          {results?.map(({ ride, scores }, i) => (
            <div key={ride.id} className="rounded-2xl bg-white p-5 shadow-xl">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-indigo-800">
                  #{i + 1} {ride.destination}
                </h2>
                <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-bold text-indigo-800">
                  Match {pct(scores.total)}
                </span>
              </div>
              <p className="text-gray-600">Host: {ride.host}</p>
              <p className="text-gray-600">Pickup: {ride.pickupPoint}</p>
              <p className="text-gray-600">
                Departs: {new Date(ride.departFrom).toLocaleString()} to{" "}
                {new Date(ride.departUntil).toLocaleString()}
              </p>
              <p className="text-gray-600">Seats: {ride.seats} | Total fare: ₹{ride.totalFare}</p>
              <div className="mt-3 rounded-lg bg-gray-100 p-3 text-sm text-gray-700">
                <p className="font-bold">Why this ranking:</p>
                <p>Destination: {pct(scores.destination)} (weight 50%)</p>
                <p>Time overlap: {pct(scores.time)} (weight 30%)</p>
                <p>
                  Pickup: {pct(scores.pickup)} (weight 20%)
                  {scores.pickupKm !== null && `, ${scores.pickupKm.toFixed(2)} km apart`}
                </p>
              </div>
              <RequestButton rideId={ride.id} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}