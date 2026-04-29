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
    if (n.includes("openai")) return <div className="size-full flex items-center justify-center bg-white text-black rounded-sm font-bold text-[10px]">OA</div>;
    if (n.includes("google") || n.includes("gemini")) return <div className="size-full flex items-center justify-center bg-blue-500 rounded-sm"><Cloud className="size-3 text-white" /></div>;
    if (n.includes("anthropic")) return <div className="size-full flex items-center justify-center bg-orange-500 rounded-sm"><Zap className="size-3 text-white" /></div>;
    if (n.includes("meta") || n.includes("llama")) return <div className="size-full flex items-center justify-center bg-blue-600 rounded-sm"><Infinity className="size-3 text-white" /></div>;
    if (n.includes("mistral")) return <div className="size-full flex items-center justify-center bg-sky-400 rounded-sm"><Wind className="size-3 text-white" /></div>;
    if (n.includes("nvidia")) return <div className="size-full flex items-center justify-center bg-[#76b900] rounded-sm"><div className="size-2.5 border-2 border-black rounded-full" /></div>;
    if (n.includes("poolside")) return <div className="size-full bg-blue-600 rounded-full flex items-center justify-center"><div className="size-2 bg-white/40 rounded-full blur-[0.5px]" /></div>;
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
    const [viewMode, setViewMode] = useState<"list" | "grid">("list");

    const modelsQuery = useQuery({
        queryKey: ["models-list"],
        queryFn: async () => {
            const response = await elysiaClient.models.get();
            if (response.error) throw new Error("Failed to fetch models");
            return response.data;
        },
    });

    const allModels = modelsQuery.data?.models ?? [];
    
    const categoryCounts = allModels.reduce((acc, model) => {
        const cat = model.category?.toLowerCase() || "other";
        acc[cat] = (acc[cat] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const filteredModels = allModels.filter((model: any) => {
        const matchesSearch = model.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            model.company.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === "all" || model.category?.toLowerCase() === activeCategory;
        return matchesSearch && matchesCategory;
    });

    const formatTokens = (val: number | null) => {
        if (!val) return "0.00B";
        if (val >= 1000000000) return (val / 1000000000).toFixed(2) + "B";
        if (val >= 1000000) return (val / 1000000).toFixed(0) + "M";
        if (val >= 1000) return (val / 1000).toFixed(0) + "K";
        return val.toString();
    };

    return (
        <DashboardLayout>
            <div className="space-y-6 max-w-7xl mx-auto px-6 py-4 min-h-screen bg-[#050505]">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                    <h1 className="text-2xl font-semibold tracking-tight text-white">Models</h1>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <div className="relative flex-1 sm:w-[400px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-white/20" />
                            <Input
                                placeholder="Search models..."
                                className="pl-9 bg-[#0d0d0d] border-white/5 h-10 focus:border-white/20 focus:ring-0 text-sm rounded-lg text-white"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <Button variant="outline" size="sm" className="bg-[#151515] border-white/5 text-xs font-semibold gap-2 hidden sm:flex h-10 px-4 hover:bg-[#1a1a1a] text-white/80">
                            <Scale className="size-4 opacity-50" />
                            Compare
                        </Button>
                        <Button variant="outline" size="sm" className="bg-[#151515] border-white/5 text-xs font-semibold gap-2 hidden sm:flex h-10 px-4 hover:bg-[#1a1a1a] text-white/80">
                            <ArrowDownUp className="size-4 opacity-50" />
                            Newest
                            <ChevronDown className="size-4 opacity-30" />
                        </Button>
                        <div className="flex items-center bg-[#151515] rounded-lg border border-white/5 p-1 h-10">
                            <button 
                                onClick={() => setViewMode("grid")}
                                className={`p-1.5 rounded-md transition-all ${viewMode === "grid" ? "bg-[#252525] text-white" : "text-white/40 hover:text-white"}`}
                            >
                                <LayoutGrid className="size-4" />
                            </button>
                            <button 
                                onClick={() => setViewMode("list")}
                                className={`p-1.5 rounded-md transition-all ${viewMode === "list" ? "bg-[#252525] text-white" : "text-white/40 hover:text-white"}`}
                            >
                                <List className="size-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Filter Chips */}
                <div className="flex items-center gap-2.5 overflow-x-auto pb-2 no-scrollbar scrollbar-hide">
                    {CATEGORIES.map((cat) => {
                        const Icon = cat.icon;
                        const isActive = activeCategory === cat.id;
                        return (
                            <button
                                key={cat.id}
                                onClick={() => setActiveCategory(cat.id)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all whitespace-nowrap text-[13px] font-medium ${
                                    isActive 
                                    ? "bg-white/10 border-white/20 text-white" 
                                    : "bg-transparent border-white/5 text-white/40 hover:border-white/10 hover:text-white/60"
                                }`}
                            >
                                <Icon className={`size-4 ${isActive ? "opacity-100" : "opacity-40"}`} />
                                {cat.label}
                                <span className={`text-[11px] ${isActive ? "text-white/40" : "text-white/20"} ml-1`}>
                                    {categoryCounts[cat.id] || 0}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Models List */}
                <div className="space-y-4">
                    {modelsQuery.isLoading ? (
                        <div className="py-24 text-center">
                            <Loader2 className="size-8 animate-spin mx-auto mb-4 opacity-10 text-primary" />
                        </div>
                    ) : filteredModels.length === 0 ? (
                        <div className="py-24 text-center border border-dashed border-white/5 rounded-2xl bg-[#0a0a0a]">
                            <p className="text-white/20 text-sm font-medium">No models match your current filters.</p>
                        </div>
                    ) : (
                        <div className={viewMode === "list" ? "space-y-3" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"}>
                            {filteredModels.map((model) => (
                                <div 
                                    key={model.id}
                                    className="group relative bg-[#0a0a0a] border border-white/5 rounded-xl p-5 hover:border-white/10 transition-all hover:bg-[#0d0d0d]"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2.5 mb-2.5">
                                                <div className="size-5 shrink-0">
                                                    <BrandIcon name={model.company.name} />
                                                </div>
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <h3 className="text-[17px] font-semibold text-white/90 truncate">
                                                        {model.company.name}: {model.name} {model.pricingLabel ? `(${model.pricingLabel})` : (model.isFree ? "(free)" : "")}
                                                    </h3>
                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        {(model.pricingLabel === "free" || model.isFree) && <Gift className="size-4 text-white/20" />}
                                                        
                                                        {model.category === "text" && (
                                                            <div className="size-5 rounded bg-blue-600 flex items-center justify-center">
                                                                <Type className="size-3 text-white" />
                                                            </div>
                                                        )}
                                                        {model.category === "speech" && (
                                                            <div className="size-5 rounded bg-purple-600 flex items-center justify-center">
                                                                <Mic className="size-3 text-white" />
                                                            </div>
                                                        )}
                                                        {model.subCategory === "transcription" && (
                                                            <div className="size-5 rounded bg-purple-600 flex items-center justify-center">
                                                                <FileAudio className="size-3 text-white" />
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <p className="text-[13px] text-white/40 leading-[1.6] line-clamp-2 mb-4 font-normal">
                                                {model.description || "Inference model optimized for high-performance tasks with efficient token usage and low latency responses."}
                                            </p>
                                            
                                            <div className="flex items-center gap-3 text-[12px]">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-white/20">by</span>
                                                    <span className="text-white/60 hover:text-white cursor-pointer transition-colors">
                                                        {model.company.name.toLowerCase()}
                                                    </span>
                                                </div>
                                                <span className="text-white/5">|</span>
                                                <span className="text-white/30">
                                                    {model.releaseDate ? new Date(model.releaseDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "Apr 28, 2026"}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="text-right shrink-0">
                                            <div className="flex items-center justify-end gap-1.5 text-white/40 text-xs font-medium">
                                                <span>{formatTokens(model.contextWindow)} tokens</span>
                                                <Info className="size-3.5 opacity-50 hover:opacity-100 cursor-help transition-all" />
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

