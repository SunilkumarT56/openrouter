import { useQuery } from "@tanstack/react-query";
import { useElysiaClient } from "@/providers/Eden";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router";
import {
    Key,
    Coins,
    Zap,
    Activity,
    Plus,
    ArrowRight,
    Loader2,
    Layers,
} from "lucide-react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

export function Dashboard() {
    const elysiaClient = useElysiaClient();

    const apiKeysQuery = useQuery({
        queryKey: ["api-keys"],
        queryFn: async () => {
            const response = await elysiaClient["api-keys"].get();
            if (response.error) throw new Error("Failed to fetch API keys");
            return response.data;
        },
    });

    const modelsQuery = useQuery({
        queryKey: ["models"],
        queryFn: async () => {
            const response = await elysiaClient.models.get();
            if (response.error) throw new Error("Failed to fetch models");
            return response.data;
        },
    });

    const summaryQuery = useQuery({
        queryKey: ["usage-summary"],
        queryFn: async () => {
            const response = await elysiaClient.analytics.summary.get();
            if (response.error) throw new Error("Failed to fetch summary");
            return response.data;
        }
    });

    const historyQuery = useQuery({
        queryKey: ["usage-history"],
        queryFn: async () => {
            const response = await elysiaClient.analytics.history.get();
            if (response.error) throw new Error("Failed to fetch history");
            return response.data;
        }
    });

    const apiKeyStatsQuery = useQuery({
        queryKey: ["api-key-stats"],
        queryFn: async () => {
            const response = await elysiaClient.analytics["api-keys"].get();
            if (response.error) throw new Error("Failed to fetch API key stats");
            return response.data;
        }
    });

    const apiKeys = apiKeysQuery.data?.apiKeys ?? [];
    const activeKeys = apiKeys.filter((k) => !k.disabled);
    const summary = summaryQuery.data;
    const history = historyQuery.data ?? [];
    const apiKeyStats = apiKeyStatsQuery.data ?? [];
    const isLoading = apiKeysQuery.isLoading || summaryQuery.isLoading || apiKeyStatsQuery.isLoading;

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        Overview of your OpenRouter account.
                    </p>
                </div>

                {/* Stats */}
                {isLoading ? (
                    <div className="flex items-center gap-2 text-muted-foreground text-sm py-8">
                        <Loader2 className="size-4 animate-spin" />
                        Loading...
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Card className="bg-card/50 border-border/50">
                            <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Total Requests</span>
                                    <Activity className="size-4 text-muted-foreground/60" />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold tracking-tight">
                                    {summary?.totalRequests.toLocaleString() ?? 0}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    all time
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="bg-card/50 border-border/50">
                            <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Credits Used</span>
                                    <Coins className="size-4 text-muted-foreground/60" />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold tracking-tight">
                                    {summary?.totalCreditsUsed.toLocaleString() ?? 0}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    {((summary?.totalInputTokens ?? 0) + (summary?.totalOutputTokens ?? 0)).toLocaleString()} tokens
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="bg-card/50 border-border/50">
                            <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Active API Keys</span>
                                    <Key className="size-4 text-muted-foreground/60" />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold tracking-tight">
                                    {activeKeys.length}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    {apiKeys.length} total
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Usage Chart */}
                    <Card className="bg-card/30 border-border/50 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-sm font-semibold">Usage History</h2>
                                <p className="text-xs text-muted-foreground mt-0.5">Requests per day (Last 7 days)</p>
                            </div>
                        </div>
                        <div className="h-[200px] w-full">
                            {historyQuery.isLoading ? (
                                <div className="h-full flex items-center justify-center">
                                    <Loader2 className="size-4 animate-spin text-muted-foreground" />
                                </div>
                            ) : history.length === 0 ? (
                                <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                                    No activity data available
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={history}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="oklch(1 0 0 / 0.05)" />
                                        <XAxis
                                            dataKey="date"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: 'oklch(1 0 0 / 0.4)', fontSize: 10 }}
                                            dy={10}
                                        />
                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: 'oklch(1 0 0 / 0.4)', fontSize: 10 }}
                                        />
                                        <Tooltip
                                            cursor={{ fill: 'oklch(1 0 0 / 0.03)' }}
                                            content={({ active, payload }) => {
                                                if (active && payload && payload.length) {
                                                    const item = payload[0];
                                                    if (!item || !item.payload) return null;

                                                    return (
                                                        <div className="bg-card/90 backdrop-blur-md border border-border/50 p-2 rounded-lg shadow-xl text-[10px]">
                                                            <p className="font-medium text-foreground mb-1">{item.payload.date}</p>
                                                            <p className="text-primary">{item.value} requests</p>
                                                            <p className="text-muted-foreground">{item.payload.credits} credits</p>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            }}
                                        />
                                        <Bar
                                            dataKey="count"
                                            radius={[4, 4, 0, 0]}
                                            fill="oklch(0.7 0.15 55)"
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </Card>

                    {/* API Key Breakdown */}
                    <Card className="bg-card/30 border-border/50 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-sm font-semibold">Usage by API Key</h2>
                                <p className="text-xs text-muted-foreground mt-0.5">Distribution of credits and requests</p>
                            </div>
                        </div>
                        <div className="space-y-4">
                            {apiKeyStats.length === 0 ? (
                                <div className="h-[200px] flex items-center justify-center text-xs text-muted-foreground">
                                    No key usage data available
                                </div>
                            ) : (
                                <div className="overflow-auto max-h-[200px] pr-2">
                                    <table className="w-full text-[11px]">
                                        <thead>
                                            <tr className="text-muted-foreground border-b border-border/30">
                                                <th className="text-left py-2 font-medium">Key Name</th>
                                                <th className="text-right py-2 font-medium">Requests</th>
                                                <th className="text-right py-2 font-medium">Credits</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border/20">
                                            {apiKeyStats.map((stat) => (
                                                <tr key={stat.apiKeyId}>
                                                    <td className="py-2.5 font-medium truncate max-w-[120px]">{stat.name}</td>
                                                    <td className="py-2.5 text-right tabular-nums">{stat.count.toLocaleString()}</td>
                                                    <td className="py-2.5 text-right tabular-nums text-emerald-400 font-semibold">{stat.creditsUsed.toLocaleString()}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </Card>
                </div>

                {/* Quick actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Card className="bg-card/30 border-border/40 hover:border-border/70 transition-colors">
                        <CardContent className="pt-6">
                            <div className="flex items-start justify-between">
                                <div>
                                    <div className="size-10 rounded-lg bg-primary/5 border border-border/50 flex items-center justify-center mb-3">
                                        <Plus className="size-5 text-muted-foreground" />
                                    </div>
                                    <h3 className="font-semibold text-sm">Create API Key</h3>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Generate a new key to start making requests.
                                    </p>
                                </div>
                                <Button variant="outline" size="sm" asChild>
                                    <Link to="/api-keys">
                                        Go
                                        <ArrowRight className="size-3.5" />
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-card/30 border-border/40 hover:border-border/70 transition-colors">
                        <CardContent className="pt-6">
                            <div className="flex items-start justify-between">
                                <div>
                                    <div className="size-10 rounded-lg bg-primary/5 border border-border/50 flex items-center justify-center mb-3">
                                        <Coins className="size-5 text-muted-foreground" />
                                    </div>
                                    <h3 className="font-semibold text-sm">Add Credits</h3>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Top up your balance to keep making requests.
                                    </p>
                                </div>
                                <Button variant="outline" size="sm" asChild>
                                    <Link to="/credits">
                                        Go
                                        <ArrowRight className="size-3.5" />
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Recent API keys */}
                {apiKeys.length > 0 && (
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-sm font-semibold">Your API Keys</h2>
                            <Button variant="ghost" size="sm" asChild>
                                <Link to="/api-keys" className="text-xs">
                                    View all
                                    <ArrowRight className="size-3" />
                                </Link>
                            </Button>
                        </div>
                        <div className="rounded-xl border border-border/50 bg-card/30 overflow-hidden">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-border/50">
                                        <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Name</th>
                                        <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Key</th>
                                        <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Status</th>
                                        <th className="text-right px-4 py-3 text-xs font-medium text-muted-foreground">Credits Used</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {apiKeys.slice(0, 5).map((key) => (
                                        <tr key={key.id} className="border-b border-border/30 last:border-0">
                                            <td className="px-4 py-3 font-medium">{key.name}</td>
                                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                                {key.apiKey.slice(0, 12)}...{key.apiKey.slice(-4)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                                                        key.disabled
                                                            ? "text-muted-foreground"
                                                            : "text-emerald-400"
                                                    }`}
                                                >
                                                    <span
                                                        className={`size-1.5 rounded-full ${
                                                            key.disabled ? "bg-muted-foreground" : "bg-emerald-400"
                                                        }`}
                                                    />
                                                    {key.disabled ? "Disabled" : "Active"}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right tabular-nums">
                                                {(key.creditsConsumed ?? 0).toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
