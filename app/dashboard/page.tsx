export const dynamic = "force-dynamic";

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getBotStatus, getTokensCollection } from "@/lib/mongodb";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import LoadingOverlay from "@/components/LoadingOverlay";
import TokenManager from "@/components/TokenManager";
import {
  BotIcon,
  ExternalIcon,
  KeyIcon,
  LogoutIcon,
  PlusIcon,
  TriangleAlertIcon,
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
            <span className="bg-primary/15 text-primary ring-primary/20 grid size-10 place-items-center rounded-xl ring-1 ring-inset">
              <BotIcon className="size-5" />
            </span>
            <div className="leading-tight">
              <h1 className="text-lg font-semibold tracking-tight">Member Monitor</h1>
              <p className="text-muted-foreground text-xs">Join-alert administration</p>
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
              <ExternalIcon className="size-3.5 opacity-70" />
            </a>
            <form action="/api/auth/signout" method="POST">
              <Button type="submit" variant="outline" size="sm">
                <LogoutIcon />
                Sign out
              </Button>
            </form>
          </div>
        </header>

        {/* Status strip */}
        <Card className="mt-8 py-0">
          <div className="grid grid-cols-1 divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <StatCell label="Drainer bot">
              <span className="flex items-center gap-2.5">
                <LiveDot online={botOnline} />
                <span
                  className={cn(
                    "text-xl font-semibold",
                    botOnline ? "text-emerald-400" : "text-destructive",
                  )}
                >
                  {botOnline ? "Online" : "Offline"}
                </span>
              </span>
            </StatCell>
            <StatCell label="Active monitors">
              <span className="text-xl font-semibold tabular-nums">{activeTokens}</span>
            </StatCell>
            <StatCell label="Total tokens">
              <span className="text-muted-foreground text-xl font-semibold tabular-nums">
                {totalTokens}
              </span>
            </StatCell>
          </div>
        </Card>

        {/* Monitor tokens */}
        <Card className="mt-6">
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-2">
              <KeyIcon className="text-muted-foreground size-4" />
              Monitor tokens
            </CardTitle>
            <CardDescription className="max-w-2xl leading-relaxed">
              Each token is an alt account the selfbot logs in as to watch joins. Tokens are
              stored encrypted; the bot DMs the paired notify-user when a join is seen.
            </CardDescription>
            <Badge variant="warning" className="mt-1">
              <TriangleAlertIcon />
              User tokens violate Discord&rsquo;s ToS — use throwaway accounts only.
            </Badge>
          </CardHeader>
          <CardContent>
            <TokenManager />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 px-6 py-5">
      <span className="text-muted-foreground text-[11px] font-medium tracking-wider uppercase">
        {label}
      </span>
      {children}
    </div>
  );
}

function LiveDot({ online }: { online: boolean }) {
  return (
    <span className="relative flex size-2.5">
      {online && (
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/60" />
      )}
      <span
        className={cn(
          "relative inline-flex size-2.5 rounded-full",
          online ? "bg-emerald-500" : "bg-destructive",
        )}
      />
    </span>
  );
}
