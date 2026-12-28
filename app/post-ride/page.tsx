"use client";
import { useEffect, useState } from "react";
const inputClass =
  "mt-1 w-full rounded-lg border-2 border-gray-200 p-2.5 focus:border-violet-600 focus:outline-none";
const labelClass = "text-sm font-bold text-gray-700";

export default function PostRide() {
  const [points, setPoints] = useState<{ id: number; name: string }[]>([]);

useEffect(() => {
  fetch("/api/pickup-points")
    .then((res) => res.json())
    .then(setPoints);
}, []);
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    const res = await fetch("/api/rides", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        
        destination: data.get("destination"),
        pickupPoint: data.get("pickupPoint"),
        departFrom: data.get("departFrom"),
        departUntil: data.get("departUntil"),
        seats: data.get("seats"),
        totalFare: data.get("totalFare"),
      }),
    });

    if (res.ok) {
  alert("Ride posted!");
  form.reset();
} else if (res.status === 401) {
  alert("Please log in first.");
} else {
      alert("Something went wrong. Check the fields and try again.");
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-300 to-gray-600 p-6">
      <div className="mx-auto mt-10 max-w-md rounded-2xl bg-white p-7 shadow-2xl">
        <h1 className="mb-2 text-2xl font-bold text-indigo-800">Post a Ride</h1>
        <p className="mb-5 text-gray-500">
          Share ride with students going your way.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div>
            <label className={labelClass}>Destination</label>
            <input
              name="destination"
              type="text"
              required
              placeholder="e.g. Kolkata Airport"
              className={inputClass}
            />
          </div>
          <div>
  <label className={labelClass}>Pickup point</label>
  <select name="pickupPoint" required defaultValue="" className={inputClass}>
    <option value="" disabled>
      Select a pickup point
    </option>
    {points.map((p) => (
      <option key={p.id} value={p.name}>
        {p.name}
      </option>
    ))}
  </select>
</div>
          <div>
            <label className={labelClass}>Departure from</label>
            <input
              name="departFrom"
              type="datetime-local"
              required
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Departure until</label>
            <input
              name="departUntil"
              type="datetime-local"
              required
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Available Seats</label>
            <input
              name="seats"
              type="number"
              min="1"
              max="6"
              required
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Total fare (in rupees)</label>
            <input
              name="totalFare"
              type="number"
              min="1"
              required
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-gradient-to-br from-indigo-700 to-indigo-600 py-3 font-bold text-white hover:opacity-90"
          >
            Post Ride
          </button>
        </form>
      </div>
    </div>
  );
}