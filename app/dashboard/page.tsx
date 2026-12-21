export const dynamic = "force-dynamic";

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getBotStatus, getTokensCollection } from "@/lib/mongodb";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import LoadingOverlay from "@/components/LoadingOverlay";
import TokenManager from "@/components/TokenManager";
import {
  BotIcon,
  ExternalIcon,
  KeyIcon,
  LogoutIcon,
  PlusIcon,
} from "@/components/icons";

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
    <div className="bg-background text-foreground min-h-screen">
      <LoadingOverlay />

      <div className="mx-auto max-w-5xl px-6 py-10 md:py-12">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="bg-primary text-primary-foreground grid size-10 place-items-center rounded-md border-2 border-black shadow-[3px_3px_0_0_#000]">
              <BotIcon className="size-5" />
            </span>
            <div className="leading-tight">
              <h1 className="text-lg font-extrabold tracking-tight">MEMBER MONITOR</h1>
              <p className="text-xs font-bold text-black/60">Join-alert administration</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ size: "sm" }))}
            >
              <PlusIcon />
              Add bot to a server
              <ExternalIcon className="size-3.5" />
            </a>
            <form action="/api/auth/signout" method="POST">
              <Button type="submit" variant="outline" size="sm">
                <LogoutIcon />
                Sign out
              </Button>
            </form>
          </div>
        </header>

        {/* Stats */}
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <StatCard label="Drainer bot">
            <span className="flex items-center gap-2.5">
              <span
                className={cn(
                  "size-4 border-2 border-black",
                  botOnline ? "bg-emerald-400" : "bg-destructive",
                )}
              />
              <span className="text-2xl font-extrabold">{botOnline ? "Online" : "Offline"}</span>
            </span>
          </StatCard>
          <StatCard label="Active monitors">
            <span className="text-primary text-3xl font-extrabold tabular-nums">
              {activeTokens}
            </span>
          </StatCard>
          <StatCard label="Total tokens">
            <span className="text-3xl font-extrabold tabular-nums">{totalTokens}</span>
          </StatCard>
        </div>

        {/* Monitor tokens */}
        <Card className="mt-6">
          <CardHeader className="border-b-2 border-black pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-extrabold">
              <KeyIcon className="size-4" />
              MONITOR TOKENS
            </CardTitle>
            <CardDescription className="text-foreground max-w-2xl leading-relaxed font-medium">
              Each token is an alt account the selfbot logs in as to watch joins. Tokens are
              stored encrypted; the bot DMs the paired notify-user when a join is seen.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TokenManager />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Card className="gap-0 py-0">
      <div className="border-b-2 border-black px-5 py-2.5">
        <span className="text-[11px] font-extrabold tracking-wider uppercase">{label}</span>
      </div>
      <div className="px-5 py-4">{children}</div>
    </Card>
  );
}
