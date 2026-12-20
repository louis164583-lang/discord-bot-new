"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddSubscriberForm() {
  const [userId, setUserId] = useState("");
  const [guilds, setGuilds] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/bots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, guilds }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error);
      return;
    }

    setUserId("");
    setGuilds("");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      {error && <p className="text-red-400 text-sm">{error}</p>}
      <input
        type="text"
        placeholder="Discord user ID (who gets DMed)"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
        required
      />
      <input
        type="text"
        placeholder="Server (guild) IDs, comma-separated — or * for all"
        value={guilds}
        onChange={(e) => setGuilds(e.target.value)}
        className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium rounded px-4 py-2 transition"
      >
        {loading ? "Adding..." : "Add Subscriber"}
      </button>
    </form>
  );
}
