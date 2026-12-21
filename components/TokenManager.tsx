"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CircleAlertIcon,
  KeyIcon,
  PlusIcon,
  SpinnerIcon,
  TrashIcon,
} from "@/components/icons";

interface TokenRow {
  id: string;
  label: string;
  notifyUserId: string;
  watchGuildIds: string[];
  active: boolean;
  tokenMask: string;
}

export default function TokenManager() {
  const [tokens, setTokens] = useState<TokenRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [label, setLabel] = useState("");
  const [token, setToken] = useState("");
  const [notifyUserId, setNotifyUserId] = useState("");
  const [watchGuildIds, setWatchGuildIds] = useState("");
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/tokens");
    if (res.ok) {
      const data = await res.json();
      setTokens(data.tokens ?? []);
    }
    setLoaded(true);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setAdding(true);
    const res = await fetch("/api/tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label, token, notifyUserId, watchGuildIds }),
    });
    const data = await res.json();
    setAdding(false);
    if (!res.ok) {
      setError(data.error ?? "Failed to add token");
      return;
    }
    setLabel("");
    setToken("");
    setNotifyUserId("");
    setWatchGuildIds("");
    load();
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    const res = await fetch(`/api/tokens/${id}`, { method: "DELETE" });
    setConfirmId(null);
    setBusyId(null);
    if (res.ok) load();
  }

  async function toggleActive(id: string, active: boolean) {
    setBusyId(id);
    const res = await fetch(`/api/tokens/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !active }),
    });
    setBusyId(null);
    if (res.ok) load();
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Add form */}
      <form onSubmit={handleAdd} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="tk-label">Label</Label>
          <Input
            id="tk-label"
            placeholder="Client A — alt account"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            required
          />
        </div>

        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="tk-token">
            User token
            <span className="text-muted-foreground font-normal">— stored encrypted</span>
          </Label>
          <Input
            id="tk-token"
            type="password"
            autoComplete="off"
            placeholder="Alt account token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="tk-notify">Notify user ID</Label>
          <Input
            id="tk-notify"
            inputMode="numeric"
            placeholder="Discord ID the bot DMs"
            className="tabular-nums"
            value={notifyUserId}
            onChange={(e) => setNotifyUserId(e.target.value)}
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="tk-watch">
            Watch servers
            <span className="text-muted-foreground font-normal">— blank = all</span>
          </Label>
          <Input
            id="tk-watch"
            placeholder="Server IDs, comma-separated"
            className="tabular-nums"
            value={watchGuildIds}
            onChange={(e) => setWatchGuildIds(e.target.value)}
          />
        </div>

        {error && (
          <p className="text-destructive flex items-center gap-1.5 text-sm sm:col-span-2">
            <CircleAlertIcon className="size-4 shrink-0" />
            {error}
          </p>
        )}

        <div className="flex justify-end sm:col-span-2">
          <Button type="submit" disabled={adding}>
            {adding ? <SpinnerIcon /> : <PlusIcon />}
            {adding ? "Adding…" : "Add token"}
          </Button>
        </div>
      </form>

      {/* List */}
      <div className="flex flex-col gap-2">
        {!loaded ? (
          <>
            <SkeletonRow />
            <SkeletonRow />
          </>
        ) : tokens.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed px-6 py-10 text-center">
            <KeyIcon className="text-muted-foreground size-6" />
            <p className="text-sm font-medium">No monitor tokens yet</p>
            <p className="text-muted-foreground max-w-xs text-xs">
              Add an alt account&rsquo;s token above to start watching joins. It appears here
              once saved.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {tokens.map((t) => (
              <li
                key={t.id}
                className="bg-card hover:border-ring/40 flex items-center justify-between gap-4 rounded-lg border px-4 py-3 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium">{t.label}</span>
                    <span className="bg-muted text-muted-foreground shrink-0 rounded px-1.5 py-0.5 font-mono text-[11px]">
                      {t.tokenMask}
                    </span>
                  </div>
                  <div className="text-muted-foreground mt-0.5 truncate text-xs">
                    DMs <span className="text-foreground/80 tabular-nums">{t.notifyUserId}</span>
                    {" · "}
                    {t.watchGuildIds.length
                      ? `${t.watchGuildIds.length} server${t.watchGuildIds.length > 1 ? "s" : ""}`
                      : "all servers"}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleActive(t.id, t.active)}
                    disabled={busyId === t.id}
                    title={t.active ? "Pause this monitor" : "Resume this monitor"}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset transition-colors disabled:opacity-50",
                      t.active
                        ? "bg-emerald-500/10 text-emerald-400 ring-emerald-400/20 hover:bg-emerald-500/15"
                        : "bg-muted text-muted-foreground ring-border hover:text-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        t.active ? "bg-emerald-400" : "bg-muted-foreground",
                      )}
                    />
                    {t.active ? "Active" : "Paused"}
                  </button>

                  {confirmId === t.id ? (
                    <span className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(t.id)}
                        disabled={busyId === t.id}
                      >
                        {busyId === t.id ? "Deleting…" : "Confirm"}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmId(null)}
                      >
                        Cancel
                      </Button>
                    </span>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive size-7"
                      title="Delete token"
                      onClick={() => setConfirmId(t.id)}
                    >
                      <TrashIcon />
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="flex items-center justify-between rounded-lg border px-4 py-3">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3.5 w-40" />
        <Skeleton className="h-2.5 w-56" />
      </div>
      <Skeleton className="h-6 w-16" />
    </div>
  );
}
