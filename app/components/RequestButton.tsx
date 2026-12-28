"use client";

import { useState } from "react";

export default function RequestButton({ rideId }: { rideId: number }) {
  const [state, setState] = useState<"idle" | "sent">("idle");

  async function handleRequest() {
    const res = await fetch(`/api/rides/${rideId}/request`, { method: "POST" });
    if (res.ok) {
      setState("sent");
    } else if (res.status === 401) {
      alert("Please log in first.");
    } else {
      const data = await res.json();
      alert(data.error ?? "Could not send request.");
    }
  }

  if (state === "sent") {
    return <p className="mt-3 text-sm font-bold text-green-700">Request sent. Waiting for the host.</p>;
  }

  return (
    <button
      onClick={handleRequest}
      className="mt-3 rounded-lg bg-green-600 px-4 py-2 text-sm font-bold text-white hover:opacity-90"
    >
      Request seat
    </button>
  );
}