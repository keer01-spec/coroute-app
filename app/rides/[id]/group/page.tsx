"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";

type Member = { id: string; name: string; phone: string; rollNo: string };
type Group = {
  ride: { destination: string; pickupPoint: string; departFrom: string; departUntil: string; totalFare: number };
  host: Member | undefined;
  members: Member[];
  riders: number;
  perPerson: number;
};
type Msg = { id: number; body: string; createdAt: string; name: string; userId: string };

function GroupView() {
  const { id } = useParams<{ id: string }>();
  const [group, setGroup] = useState<Group | null>(null);
  const [denied, setDenied] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [me, setMe] = useState("");
  const [text, setText] = useState("");
  const bottom = useRef<HTMLDivElement>(null);

  const loadMessages = useCallback(async () => {
    const res = await fetch(`/api/rides/${id}/messages`);
    if (res.ok) {
      const data = await res.json();
      setMsgs(data.messages);
      setMe(data.me);
    }
  }, [id]);

  useEffect(() => {
    fetch(`/api/rides/${id}/group`).then(async (res) => {
      const data = await res.json();
      if (res.ok) setGroup(data);
      else setDenied(data.error ?? "Cannot open this group");
    });
    loadMessages();
    const timer = setInterval(loadMessages, 4000);
    return () => clearInterval(timer);
  }, [id, loadMessages]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    const res = await fetch(`/api/rides/${id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: text }),
    });
    if (res.ok) {
      setText("");
      loadMessages();
    }
  }

  if (denied) {
    return (
      <div className="min-h-screen bg-gray-300 p-6">
        <p className="mx-auto mt-10 max-w-md rounded-2xl bg-white p-6 text-center font-bold text-red-600">
          {denied}
        </p>
      </div>
    );
  }
  if (!group) return <p className="p-6 text-gray-700">Loading...</p>;

  const everyone = [group.host, ...group.members].filter(Boolean) as Member[];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-300 to-gray-600 p-6">
      <div className="mx-auto mt-6 max-w-2xl space-y-4">
        <div className="rounded-2xl bg-white p-5 shadow-xl">
          <h1 className="text-xl font-bold text-indigo-800">{group.ride.destination}</h1>
          <p className="text-gray-600">Pickup: {group.ride.pickupPoint}</p>
          <p className="text-gray-600">
            Departs: {new Date(group.ride.departFrom).toLocaleString()} to{" "}
            {new Date(group.ride.departUntil).toLocaleString()}
          </p>
          <p className="mt-2 font-bold text-gray-800">
            Total fare ₹{group.ride.totalFare} · {group.riders} riders · ₹{group.perPerson} each
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-xl">
          <h2 className="font-bold text-indigo-800">Group members</h2>
          {everyone.map((m, i) => (
            <p key={m.id} className="text-gray-700">
              {m.name} {i === 0 && "(host)"} · Roll {m.rollNo} · Phone {m.phone}
            </p>
          ))}
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-xl">
          <h2 className="font-bold text-indigo-800">Group chat</h2>
          <div className="mt-2 h-64 space-y-2 overflow-y-auto rounded-lg bg-gray-100 p-3">
            {msgs.length === 0 && <p className="text-sm text-gray-500">No messages yet.</p>}
            {msgs.map((m) => (
              <div key={m.id} className={m.userId === me ? "text-right" : "text-left"}>
                <span className="inline-block rounded-lg bg-white px-3 py-1 text-sm text-gray-800 shadow">
                  <b>{m.userId === me ? "You" : m.name}:</b> {m.body}
                </span>
              </div>
            ))}
            <div ref={bottom} />
          </div>
          <form onSubmit={send} className="mt-3 flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={500}
              placeholder="Type a message, e.g. meet at 5:30 PM"
              className="flex-1 rounded-lg border-2 border-gray-200 p-2 text-gray-900 focus:border-violet-600 focus:outline-none"
            />
            <button className="rounded-lg bg-indigo-600 px-4 py-2 font-bold text-white">Send</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function GroupPage() {
  return (
    <Suspense fallback={<p className="p-6 text-gray-700">Loading...</p>}>
      <GroupView />
    </Suspense>
  );
}