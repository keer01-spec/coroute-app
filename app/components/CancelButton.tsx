"use client";

import { useRouter } from "next/navigation";

export default function CancelButton({ id }: { id: number }) {
  const router = useRouter();

  async function handleCancel() {
    if (!confirm("Cancel this ride?")) return;
    const res = await fetch(`/api/rides/${id}`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({}),
});
    if (res.ok) {
      router.refresh();
    } else {
      alert("Could not cancel the ride.");
    }
  }

  return (
    <button
      onClick={handleCancel}
      className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:opacity-90"
    >
      Cancel ride
    </button>
  );
}