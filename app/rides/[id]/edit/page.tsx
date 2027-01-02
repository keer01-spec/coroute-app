"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

const inputClass =
  "mt-1 w-full rounded-lg border-2 border-gray-200 p-2.5 focus:border-violet-600 focus:outline-none";
const labelClass = "text-sm font-bold text-gray-700";

function toLocalInput(value: string) {
  const d = new Date(value);
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

type Ride = {
  destination: string;
  pickupPoint: string;
  departFrom: string;
  departUntil: string;
  seats: number;
  totalFare: number;
};

function EditRideForm() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [ride, setRide] = useState<Ride | null>(null);

  useEffect(() => {
    fetch(`/api/rides/${id}`)
      .then((res) => res.json())
      .then(setRide);
  }, [id]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);

    const res = await fetch(`/api/rides/${id}`, {
      method: "PATCH",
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
      router.push("/rides");
      router.refresh();
    } else {
      alert((await res.json()).error ?? "Check the fields.");
    }
  }

  if (!ride) {
    return <p className="p-6 text-gray-700">Loading...</p>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-300 to-gray-600 p-6">
      <div className="mx-auto mt-10 max-w-md rounded-2xl bg-white p-7 shadow-2xl">
        <h1 className="mb-5 text-2xl font-bold text-indigo-800">Edit Ride</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Destination</label>
            <input name="destination" type="text" required defaultValue={ride.destination} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Pickup point</label>
            <input name="pickupPoint" type="text" required defaultValue={ride.pickupPoint} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Departure from</label>
            <input name="departFrom" type="datetime-local" required defaultValue={toLocalInput(ride.departFrom)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Departure until</label>
            <input name="departUntil" type="datetime-local" required defaultValue={toLocalInput(ride.departUntil)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Seats still free</label>
            <input name="seats" type="number" min="0" max="6" required defaultValue={ride.seats} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Total fare (in rupees)</label>
            <input name="totalFare" type="number" min="1" required defaultValue={ride.totalFare} className={inputClass} />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-gradient-to-br from-indigo-700 to-indigo-600 py-3 font-bold text-white hover:opacity-90"
          >
            Save changes
          </button>
        </form>
      </div>
    </div>
  );
}

export default function EditRide() {
  return (
    <Suspense fallback={<p className="p-6 text-gray-700">Loading...</p>}>
      <EditRideForm />
    </Suspense>
  );
}