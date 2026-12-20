export const dynamic = "force-dynamic";

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getSubscribersCollection, getBotStatus, getSubscribeMode } from "@/lib/mongodb";
import AddSubscriberForm from "@/components/AddSubscriberForm";
import SubscribeModeToggle from "@/components/SubscribeModeToggle";
import RemoveButton from "@/components/RemoveButton";
import BackfillButton from "@/components/BackfillButton";
import RestartButton from "@/components/RestartButton";
import AutoRefresh from "@/components/AutoRefresh";
import EditGuildsForm from "@/components/EditGuildsForm";
import LoadingOverlay from "@/components/LoadingOverlay";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/");

  const col = await getSubscribersCollection();
  const subscribers = await col.find({}, { projection: { _id: 0 } }).toArray();
  const botStatus = await getBotStatus();
  const subscribeMode = await getSubscribeMode();

  const botOnline = botStatus?.status === "online";
  const watchesAll = subscribers.some((s) => (s.guilds ?? []).includes("*"));
  const serverCount = watchesAll
    ? "All"
    : new Set(subscribers.flatMap((s) => s.guilds ?? [])).size;

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <LoadingOverlay />
      <div className="max-w-4xl mx-auto space-y-8">

        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Bot Dashboard</h1>
          <div className="flex items-center gap-4">
            <a
              href="https://discord.com/oauth2/authorize?client_id=1565228781554110566&permissions=8&integration_type=0&scope=bot+applications.commands"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded px-3 py-1.5 transition"
            >
              + Add bot to a server
            </a>
            <form action="/api/auth/signout" method="POST">
              <button className="text-sm text-gray-400 hover:text-white transition">
                Sign out
              </button>
            </form>
          </div>
        </div>

        {/* Status bar */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-900 rounded-lg p-4 flex flex-col gap-1">
            <span className="text-xs text-gray-500 uppercase tracking-wide">Subscribers</span>
            <span className="text-2xl font-bold">{subscribers.length}</span>
          </div>
          <div className="bg-gray-900 rounded-lg p-4 flex flex-col gap-1">
            <span className="text-xs text-gray-500 uppercase tracking-wide">Bot Status</span>
            <span className={`text-2xl font-bold ${botOnline ? "text-green-400" : "text-red-400"}`}>
              {botOnline ? "Online" : "Offline"}
            </span>
          </div>
          <div className="bg-gray-900 rounded-lg p-4 flex flex-col gap-1">
            <span className="text-xs text-gray-500 uppercase tracking-wide">Servers Watched</span>
            <span className="text-2xl font-bold">{serverCount}</span>
          </div>
        </div>

        <div className="bg-gray-900 rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold">Alert Mode</h2>
          <SubscribeModeToggle initial={subscribeMode} />
        </div>

        <div className="bg-gray-900 rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold">Add Subscriber</h2>
          <AddSubscriberForm />
        </div>

        <div className="bg-gray-900 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold">Subscribers</h2>
              <AutoRefresh intervalSeconds={30} />
            </div>
            <div className="flex items-center gap-3">
              <BackfillButton />
              <RestartButton />
            </div>
          </div>

          {subscribers.length === 0 ? (
            <p className="text-gray-500 text-sm">No subscribers yet. Clients can run <code className="text-gray-400">/subscribe</code> in their server, or add one above.</p>
          ) : (
            <div className="space-y-3">
              {subscribers.map((sub, i) => {
                const guilds = sub.guilds ?? [];
                return (
                  <div
                    key={i}
                    className="rounded-lg border border-gray-800 bg-gray-900/50 p-4"
                  >
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-white">
                            {sub.username ?? "Unknown"}
                          </span>
                          {sub.owner ? (
                            <span className="bg-indigo-600 text-white text-xs px-2 py-0.5 rounded-full">
                              Owner
                            </span>
                          ) : (
                            <span className="text-gray-600 text-xs">Subscriber</span>
                          )}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5 font-mono">
                          ID: {sub.userId}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-3">
                        <EditGuildsForm userId={sub.userId} currentGuilds={guilds} />
                        {!sub.owner && <RemoveButton userId={sub.userId} />}
                      </div>
                    </div>

                    {/* Guilds */}
                    <div className="mt-3 pt-3 border-t border-gray-800 flex flex-wrap gap-1.5">
                      {guilds.length === 0 ? (
                        <span className="text-xs text-gray-600">No servers</span>
                      ) : (
                        guilds.map((g) => (
                          <span
                            key={g}
                            className="text-xs bg-gray-800 border border-gray-700 px-2 py-0.5 rounded font-mono text-gray-300"
                          >
                            {g === "*" ? "All servers" : g}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
