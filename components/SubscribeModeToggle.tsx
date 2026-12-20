"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SubscribeModeToggle({ initial }: { initial: boolean }) {
  const [subscribeMode, setSubscribeMode] = useState(initial);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleToggle() {
    const next = !subscribeMode;
    setLoading(true);
    setSubscribeMode(next); // optimistic

    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subscribeMode: next }),
    });

    setLoading(false);
    if (!res.ok) {
      setSubscribeMode(!next); // revert on failure
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-1">
        <p className="text-sm font-medium text-white">
          {subscribeMode ? "Manual subscribe mode" : "Auto-notify server owners"}
        </p>
        <p className="text-xs text-gray-500 max-w-md">
          {subscribeMode
            ? "Only people in the subscribers list get DMs. Clients opt in with /subscribe or you add them above."
            : "Subscribers are ignored. When anyone joins any server the bot is in, that server's owner is DMed automatically."}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={subscribeMode}
        onClick={handleToggle}
        disabled={loading}
        className={`relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition disabled:opacity-50 ${
          subscribeMode ? "bg-indigo-600" : "bg-gray-600"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
            subscribeMode ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}
