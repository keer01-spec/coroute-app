"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/db/auth-client";

const inputClass =
  "mt-1 w-full rounded-lg border-2 border-gray-200 p-2.5 focus:border-violet-600 focus:outline-none";
const labelClass = "text-sm font-bold text-gray-700";

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const data = new FormData(e.currentTarget);

    const { error } = await authClient.signIn.email({
      email: String(data.get("email")),
      password: String(data.get("password")),
    });

    if (error) {
      setError(error.message ?? "Could not log in.");
    } else {
      router.push("/rides");
      router.refresh();
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-300 to-gray-600 p-6">
      <div className="mx-auto mt-10 max-w-md rounded-2xl bg-white p-7 shadow-2xl">
        <h1 className="mb-5 text-2xl font-bold text-indigo-800">Log in</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Email</label>
            <input name="email" type="email" required className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Password</label>
            <input name="password" type="password" required className={inputClass} />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            className="w-full rounded-lg bg-gradient-to-br from-indigo-700 to-indigo-600 py-3 font-bold text-white hover:opacity-90"
          >
            Log in
          </button>
        </form>
      </div>
    </div>
  );
}