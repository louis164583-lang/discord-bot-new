export const dynamic = "force-dynamic";

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getBotStatus, getTokensCollection } from "@/lib/mongodb";
import LoadingOverlay from "@/components/LoadingOverlay";
import TokenManager from "@/components/TokenManager";

const INVITE_URL =
  "https://discord.com/oauth2/authorize?client_id=1565228781554110566&permissions=8&integration_type=0&scope=bot+applications.commands";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/");

  const botStatus = await getBotStatus();
  const botOnline = botStatus?.status === "online";

  const tokensCol = await getTokensCollection();
  const totalTokens = await tokensCol.countDocuments({});
  const activeTokens = await tokensCol.countDocuments({ active: true });

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <LoadingOverlay />

      <div className="mx-auto max-w-5xl px-6 py-10 md:py-12">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500/15 text-indigo-300 ring-1 ring-inset ring-indigo-400/20">
              <BotIcon className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <h1 className="text-lg font-semibold tracking-tight">Member Monitor</h1>
              <p className="text-xs text-neutral-500">Join-alert administration</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition-colors duration-150 hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60"
            >
              <PlusIcon className="h-4 w-4" />
              Add bot to a server
              <ExternalIcon className="h-3.5 w-3.5 text-indigo-200/80" />
            </a>
            <form action="/api/auth/signout" method="POST">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-neutral-400 transition-colors duration-150 hover:border-white/20 hover:text-neutral-100"
              >
                <LogoutIcon className="h-4 w-4" />
                Sign out
              </button>
            </form>
          </div>
        </header>

        {/* Status strip */}
        <section className="mt-8 grid grid-cols-1 divide-y divide-white/[0.06] overflow-hidden rounded-xl border border-white/[0.06] bg-neutral-900/40 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <StatCell label="Drainer bot">
            <span className="flex items-center gap-2.5">
              <LiveDot online={botOnline} />
              <span
                className={`text-xl font-semibold ${
                  botOnline ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {botOnline ? "Online" : "Offline"}
              </span>
            </span>
          </StatCell>
          <StatCell label="Active monitors">
            <span className="text-xl font-semibold tabular-nums">{activeTokens}</span>
          </StatCell>
          <StatCell label="Total tokens">
            <span className="text-xl font-semibold tabular-nums text-neutral-300">
              {totalTokens}
            </span>
          </StatCell>
        </section>

        {/* Monitor tokens */}
        <section className="mt-6 rounded-xl border border-white/[0.06] bg-neutral-900/40">
          <div className="border-b border-white/[0.06] px-5 py-4">
            <div className="flex items-center gap-2.5">
              <KeyIcon className="h-4 w-4 text-neutral-400" />
              <h2 className="text-sm font-semibold tracking-tight">Monitor tokens</h2>
            </div>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-neutral-500">
              Each token is an alt account the selfbot logs in as to watch joins. Tokens are
              stored encrypted; the bot DMs the paired notify-user when a join is seen.
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2 py-1 text-xs text-amber-300/90 ring-1 ring-inset ring-amber-400/20">
              <AlertIcon className="h-3.5 w-3.5 shrink-0" />
              User tokens violate Discord&rsquo;s ToS — use throwaway accounts only.
            </p>
          </div>
          <div className="p-5">
            <TokenManager />
          </div>
        </section>
      </div>
    </div>
  );
}

/* ---- small server-rendered pieces ---- */

function StatCell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 px-5 py-4">
      <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
        {label}
      </span>
      {children}
    </div>
  );
}

function LiveDot({ online }: { online: boolean }) {
  return (
    <span className="relative flex h-2.5 w-2.5">
      {online && (
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500/60" />
      )}
      <span
        className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
          online ? "bg-emerald-500" : "bg-red-500"
        }`}
      />
    </span>
  );
}

/* ---- icons (Lucide-style, single 1.75 stroke) ---- */

type IconProps = { className?: string };
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function BotIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M12 8V4H8" />
      <rect width="16" height="12" x="4" y="8" rx="2" />
      <path d="M2 14h2" />
      <path d="M20 14h2" />
      <path d="M15 13v2" />
      <path d="M9 13v2" />
    </svg>
  );
}

function PlusIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

function ExternalIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6" />
    </svg>
  );
}

function LogoutIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" x2="9" y1="12" y2="12" />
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
      <path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}
