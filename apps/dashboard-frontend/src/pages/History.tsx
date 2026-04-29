import { useQuery } from "@tanstack/react-query";
import { useElysiaClient } from "@/providers/Eden";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Loader2, MessageSquare, Cpu, Zap, Coins } from "lucide-react";

export function History() {
    const elysiaClient = useElysiaClient();

    const historyQuery = useQuery({
        queryKey: ["conversations"],
        queryFn: async () => {
            const response = await elysiaClient.conversations.get();
            if (response.error) throw new Error("Failed to fetch conversation history");
            return response.data;
        },
    });

    const conversations = historyQuery.data?.conversations ?? [];

    return (
        <DashboardLayout>
            <div className="space-y-8">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Conversation History</h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        Review your past AI interactions and token usage.
                    </p>
                </div>

                {historyQuery.isLoading ? (
                    <div className="flex items-center gap-2 text-muted-foreground text-sm py-8">
                        <Loader2 className="size-4 animate-spin" />
                        Loading history...
                    </div>
                ) : conversations.length === 0 ? (
                    <Card className="bg-card/30 border-dashed border-border/50">
                        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <div className="size-12 rounded-full bg-primary/5 flex items-center justify-center mb-4">
                                <MessageSquare className="size-6 text-muted-foreground/40" />
                            </div>
                            <h3 className="font-medium text-muted-foreground">No conversations yet</h3>
                            <p className="text-xs text-muted-foreground/60 mt-1 max-w-[200px]">
                                Your API interactions will appear here once you start using your keys.
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {conversations.map((conv) => (
                            <Card key={conv.id} className="bg-card/30 border-border/50 overflow-hidden">
                                <CardHeader className="py-4 border-b border-border/30 bg-muted/20">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="size-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                                                <Zap className="size-4 text-primary" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold">{conv.modelProviderMapping.model.name}</p>
                                                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                                                    via {conv.modelProviderMapping.provider.name}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs font-medium">{new Date(conv.createdAt).toLocaleDateString()}</p>
                                            <p className="text-[10px] text-muted-foreground">{new Date(conv.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="py-4 space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Input</p>
                                            <p className="text-xs text-foreground/80 line-clamp-3 bg-background/50 p-2 rounded border border-border/30">
                                                {conv.input}
                                            </p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Output</p>
                                            <p className="text-xs text-foreground/80 line-clamp-3 bg-background/50 p-2 rounded border border-border/30">
                                                {conv.output}
                                            </p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-6 pt-2 border-t border-border/20">
                                        <div className="flex items-center gap-2">
                                            <Cpu className="size-3.5 text-muted-foreground" />
                                            <span className="text-[11px] text-muted-foreground">
                                                <strong className="text-foreground">{conv.inputTokenCount + conv.outputTokenCount}</strong> tokens
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Coins className="size-3.5 text-muted-foreground" />
                                            <span className="text-[11px] text-muted-foreground">
        
                                                <strong className="text-foreground">{conv.creditsCharged?.toLocaleString() ?? 0}</strong> credits
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
