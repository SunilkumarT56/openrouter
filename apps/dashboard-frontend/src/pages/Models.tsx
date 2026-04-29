import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useElysiaClient } from "@/providers/Eden";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Loader2,
    Search,
    Type,
    Image as ImageIcon,
    Database,
    AudioLines,
    Video,
    ArrowDownUp,
    Mic,
    FileAudio,
    Scale,
    ChevronDown,
    LayoutGrid,
    List,
    Info,
    Gift,
    Box,
    Sparkles,
    Cloud,
    Zap,
    Infinity,
    Wind,
    Layers,
    Bolt,
    Globe,
} from "lucide-react";

function BrandIcon({ name, className = "size-4" }: { name: string; className?: string }) {
    const n = name.toLowerCase();
    if (n.includes("openai")) return <Sparkles className={`${className} text-emerald-400`} />;
    if (n.includes("google") || n.includes("gemini")) return <Cloud className={`${className} text-blue-400`} />;
    if (n.includes("anthropic")) return <Zap className={`${className} text-orange-400`} />;
    if (n.includes("meta") || n.includes("llama")) return <Infinity className={`${className} text-blue-500`} />;
    if (n.includes("mistral")) return <Wind className={`${className} text-sky-400`} />;
    if (n.includes("together")) return <Layers className={`${className} text-purple-400`} />;
    if (n.includes("groq")) return <Bolt className={`${className} text-yellow-400`} />;
    if (n.includes("perplexity")) return <Globe className={`${className} text-cyan-400`} />;
    if (n.includes("nvidia")) return <div className="bg-[#76b900] rounded-sm flex items-center justify-center p-0.5"><div className="size-full bg-black rounded-[1px]" /></div>;
    return <Box className={`${className} text-muted-foreground`} />;
}

const CATEGORIES = [
    { id: "text", label: "Text", icon: Type },
    { id: "image", label: "Image", icon: ImageIcon },
    { id: "embeddings", label: "Embeddings", icon: Database },
    { id: "audio", label: "Audio", icon: AudioLines },
    { id: "video", label: "Video", icon: Video },
    { id: "rerank", label: "Rerank", icon: ArrowDownUp },
    { id: "speech", label: "Speech", icon: Mic },
    { id: "transcription", label: "Transcription", icon: FileAudio },
];

export function Models() {
    const elysiaClient = useElysiaClient();
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState("text");
    const [viewMode, setViewMode] = useState<"grid" | "list">("list");

    const modelsQuery = useQuery({
        queryKey: ["models-list"],
        queryFn: async () => {
            const response = await elysiaClient.models.get();
            if (response.error) throw new Error("Failed to fetch models");
            return response.data;
        },
    });

    const models = (modelsQuery.data?.models ?? []).filter((model: any) => {
        const matchesSearch = model.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            model.company.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === "all" || model.category?.toLowerCase() === activeCategory;
        return matchesSearch && matchesCategory;
    });

    // Mock counts for filters
    const counts: Record<string, number> = {
        text: 662,
        image: 18,
        embeddings: 26,
        audio: 5,
        video: 11,
        rerank: 3,
        speech: 8,
        transcription: 2
    };

    return (
        <DashboardLayout>
            <div className="space-y-6 max-w-7xl mx-auto px-4 py-6">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground self-start">Models</h1>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <div className="relative flex-1 sm:w-72">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50" />
                            <Input
                                placeholder="Search models..."
                                className="pl-9 bg-muted/20 border-border/40 h-9"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <Button variant="outline" size="sm" className="bg-muted/20 border-border/40 text-xs gap-2 hidden sm:flex">
                            <Scale className="size-3.5" />
                            Compare
                        </Button>
                        <Button variant="outline" size="sm" className="bg-muted/20 border-border/40 text-xs gap-2 hidden sm:flex">
                            Newest
                            <ChevronDown className="size-3.5 opacity-50" />
                        </Button>
                        <div className="flex items-center bg-muted/30 rounded-md border border-border/40 p-0.5">
                            <button 
                                onClick={() => setViewMode("grid")}
                                className={`p-1.5 rounded-[4px] transition-colors ${viewMode === "grid" ? "bg-muted shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                            >
                                <LayoutGrid className="size-4" />
                            </button>
                            <button 
                                onClick={() => setViewMode("list")}
                                className={`p-1.5 rounded-[4px] transition-colors ${viewMode === "list" ? "bg-muted shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                            >
                                <List className="size-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Filter Chips */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide no-scrollbar">
                    {CATEGORIES.map((cat) => {
                        const Icon = cat.icon;
                        const isActive = activeCategory === cat.id;
                        return (
                            <button
                                key={cat.id}
                                onClick={() => setActiveCategory(cat.id)}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-md border transition-all whitespace-nowrap text-xs font-medium ${
                                    isActive 
                                    ? "bg-foreground/5 border-foreground/20 text-foreground" 
                                    : "bg-muted/10 border-border/30 text-muted-foreground hover:border-border/60 hover:text-foreground"
                                }`}
                            >
                                <Icon className="size-3.5" />
                                {cat.label}
                                <span className="opacity-40 font-normal">{counts[cat.id] || 0}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Models List */}
                <div className="space-y-4 pt-2">
                    {modelsQuery.isLoading ? (
                        <div className="py-20 text-center text-muted-foreground">
                            <Loader2 className="size-6 animate-spin mx-auto mb-4 opacity-20" />
                            <p className="text-sm">Loading model registry...</p>
                        </div>
                    ) : models.length === 0 ? (
                        <div className="py-20 text-center">
                            <div className="size-12 rounded-full bg-muted/20 flex items-center justify-center mx-auto mb-4">
                                <Search className="size-6 text-muted-foreground/40" />
                            </div>
                            <p className="text-muted-foreground text-sm">No models found matching your search.</p>
                        </div>
                    ) : (
                        <div className="grid gap-3">
                            {models.map((model) => (
                                <div 
                                    key={model.id}
                                    className="group relative bg-[#0d0d0d] border border-border/30 rounded-xl p-5 hover:border-border/60 transition-all cursor-pointer"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 min-w-0 space-y-3">
                                            <div className="flex items-center gap-2.5">
                                                <div className="size-5 shrink-0 flex items-center justify-center">
                                                    <BrandIcon name={model.company.name} className="size-4" />
                                                </div>
                                                <h3 className="text-lg font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                                                    {model.company.name}: {model.name} {model.pricingLabel || (model.isFree ? "(free)" : "")}
                                                </h3>
                                                <div className="flex items-center gap-1.5">
                                                    {model.isFree && <Gift className="size-3.5 text-foreground/40" />}
                                                    <div className="size-5 rounded-sm bg-blue-500/10 flex items-center justify-center">
                                                        <Type className="size-3 text-blue-400" />
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <p className="text-sm text-muted-foreground/70 leading-relaxed line-clamp-2 max-w-5xl">
                                                {model.description || "No description available for this model. It provides high-performance inference for various tasks including text generation and analysis."}
                                            </p>

                                            <div className="flex items-center gap-3 text-[11px] font-medium">
                                                <span className="text-muted-foreground/50">by <span className="text-foreground/60 hover:underline">{model.company.name.toLowerCase()}</span></span>
                                                <span className="text-muted-foreground/30">|</span>
                                                <span className="text-muted-foreground/50">{model.releaseDate ? new Date(model.releaseDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "Apr 28, 2026"}</span>
                                            </div>
                                        </div>

                                        <div className="text-right shrink-0 space-y-1">
                                            <div className="flex items-center justify-end gap-1.5 text-muted-foreground/40 font-mono text-sm">
                                                <span>{model.contextWindow ? (model.contextWindow / 1000).toFixed(2) + "B" : "0.00B"} tokens</span>
                                                <Info className="size-3.5" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
