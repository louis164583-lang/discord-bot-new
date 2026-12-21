"use client";

import { useEffect, useState } from "react";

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
      <form onSubmit={handleAdd} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Label" className="sm:col-span-2">
          <input
            type="text"
            placeholder="Client A — alt account"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className={inputCls}
            required
          />
        </Field>
        <Field label="User token" hint="stored encrypted" className="sm:col-span-2">
          <input
            type="password"
            placeholder="Alt account token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className={inputCls}
            autoComplete="off"
            required
          />
        </Field>
        <Field label="Notify user ID">
          <input
            type="text"
            inputMode="numeric"
            placeholder="Discord ID the bot DMs"
            value={notifyUserId}
            onChange={(e) => setNotifyUserId(e.target.value)}
            className={`${inputCls} tabular-nums`}
            required
          />
        </Field>
        <Field label="Watch servers" hint="blank = all">
          <input
            type="text"
            placeholder="Server IDs, comma-separated"
            value={watchGuildIds}
            onChange={(e) => setWatchGuildIds(e.target.value)}
            className={`${inputCls} tabular-nums`}
          />
        </Field>

        {error && (
          <p className="sm:col-span-2 inline-flex items-center gap-1.5 text-sm text-red-400">
            <AlertIcon className="h-4 w-4 shrink-0" />
            {error}
          </p>
        )}

        <div className="sm:col-span-2 flex justify-end">
          <button
            type="submit"
            disabled={adding}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {adding ? <SpinnerIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
            {adding ? "Adding…" : "Add token"}
          </button>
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
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-white/10 px-6 py-10 text-center">
            <KeyIcon className="h-6 w-6 text-neutral-600" />
            <p className="text-sm font-medium text-neutral-300">No monitor tokens yet</p>
            <p className="max-w-xs text-xs text-neutral-500">
              Add an alt account&rsquo;s token above to start watching joins. It appears here
              once saved.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {tokens.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between gap-4 rounded-lg border border-white/[0.06] bg-neutral-900/60 px-4 py-3 transition-colors duration-150 hover:border-white/10"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium text-neutral-100">
                      {t.label}
                    </span>
                    <span className="shrink-0 rounded bg-neutral-800 px-1.5 py-0.5 font-mono text-[11px] text-neutral-400">
                      {t.tokenMask}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-xs text-neutral-500">
                    DMs <span className="tabular-nums text-neutral-400">{t.notifyUserId}</span>
                    {" · "}
                    {t.watchGuildIds.length
                      ? `${t.watchGuildIds.length} server${t.watchGuildIds.length > 1 ? "s" : ""}`
                      : "all servers"}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    onClick={() => toggleActive(t.id, t.active)}
                    disabled={busyId === t.id}
                    title={t.active ? "Pause this monitor" : "Resume this monitor"}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors duration-150 disabled:opacity-50 ${
                      t.active
                        ? "bg-emerald-500/10 text-emerald-300 ring-1 ring-inset ring-emerald-400/20 hover:bg-emerald-500/15"
                        : "bg-neutral-800 text-neutral-400 ring-1 ring-inset ring-white/10 hover:text-neutral-200"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        t.active ? "bg-emerald-400" : "bg-neutral-500"
                      }`}
                    />
                    {t.active ? "Active" : "Paused"}
                  </button>

                  {confirmId === t.id ? (
                    <span className="flex items-center gap-1">
                      <button
                        onClick={() => handleDelete(t.id)}
                        disabled={busyId === t.id}
                        className="rounded-md bg-red-500/15 px-2 py-1 text-xs font-medium text-red-300 ring-1 ring-inset ring-red-400/25 transition-colors hover:bg-red-500/25 disabled:opacity-50"
                      >
                        {busyId === t.id ? "Deleting…" : "Confirm"}
                      </button>
                      <button
                        onClick={() => setConfirmId(null)}
                        className="rounded-md px-2 py-1 text-xs text-neutral-400 transition-colors hover:text-neutral-200"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      onClick={() => setConfirmId(t.id)}
                      title="Delete token"
                      className="grid h-7 w-7 place-items-center rounded-md text-neutral-500 transition-colors duration-150 hover:bg-red-500/10 hover:text-red-400"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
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

const inputCls =
  "w-full rounded-lg border border-white/10 bg-neutral-950/60 px-3 py-2 text-sm text-neutral-100 placeholder-neutral-600 transition-colors duration-150 focus:border-indigo-500/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/25";

function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <span className="flex items-center gap-1.5 text-xs font-medium text-neutral-400">
        {label}
        {hint && <span className="font-normal text-neutral-600">— {hint}</span>}
      </span>
      {children}
    </label>
  );
}

function SkeletonRow() {
  return (
    <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-neutral-900/40 px-4 py-3">
      <div className="flex flex-col gap-2">
        <div className="h-3.5 w-40 animate-pulse rounded bg-neutral-800" />
        <div className="h-2.5 w-56 animate-pulse rounded bg-neutral-800/70" />
      </div>
      <div className="h-6 w-16 animate-pulse rounded bg-neutral-800" />
    </div>
  );
}

/* ---- icons ---- */
type IconProps = { className?: string };
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function PlusIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

function TrashIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M3 6h18" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" x2="10" y1="11" y2="17" />
      <line x1="14" x2="14" y1="11" y2="17" />
    </svg>
  );
}

function KeyIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
      <circle cx="16.5" cy="7.5" r=".5" fill="currentColor" />
    </svg>
  );
}

function AlertIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" x2="12" y1="8" y2="12" />
      <line x1="12" x2="12.01" y1="16" y2="16" />
    </svg>
  );
}

function SpinnerIcon({ className }: IconProps) {
  return (
    <svg {...base} className={`${className ?? ""} animate-spin`} aria-hidden="true">
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}
