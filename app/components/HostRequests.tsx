"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Req = { id: number; status: string; name: string; rollNo: string };

export default function HostRequests({ rideId }: { rideId: number }) {
  const router = useRouter();
  const [requests, setRequests] = useState<Req[]>([]);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/rides/${rideId}/request`);
    if (res.ok) {
      const data = await res.json();
      setRequests(data.requests);
    }
  }, [rideId]);

  useEffect(() => {
    load();
  }, [load]);

  async function decide(requestId: number, action: "approve" | "decline") {
    setMessage("");
    const res = await fetch(`/api/rides/${rideId}/request/${requestId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    if (!res.ok) setMessage(data.error ?? "Something went wrong");
    await load();
    router.refresh();
  }

  if (requests.length === 0) return null;

  return (
    <div className="mt-3 rounded-lg bg-gray-100 p-3 text-sm">
      <p className="font-bold text-gray-800">Seat requests</p>
      {requests.map((r) => (
        <div key={r.id} className="mt-2 flex items-center justify-between">
          <span className="text-gray-700">
            {r.name} ({r.rollNo}), {r.status}
          </span>
          {r.status === "pending" && (
            <span className="flex gap-2">
              <button
                onClick={() => decide(r.id, "approve")}
                className="rounded bg-green-600 px-3 py-1 font-bold text-white"
              >
                Approve
              </button>
              <button
                onClick={() => decide(r.id, "decline")}
                className="rounded bg-red-600 px-3 py-1 font-bold text-white"
              >
                Decline
              </button>
            </span>
          )}
        </div>
      ))}
      {message && <p className="mt-2 text-red-600">{message}</p>}
    </div>
  );
}