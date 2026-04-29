import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useElysiaClient } from "@/providers/Eden";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Plus,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Copy,
    Trash2,
    Search,
    Info,
    Shield,
    Globe,
    MoreVertical,
    Eye,
    EyeOff,
} from "lucide-react";

export function ApiKeys() {
    const elysiaClient = useElysiaClient();
    const queryClient = useQueryClient();
    const [searchQuery, setSearchQuery] = useState("");
    const [newlyCreatedKey, setNewlyCreatedKey] = useState<string | null>(null);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [revealedKeys, setRevealedKeys] = useState<Set<string>>(new Set());
    
    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        monthlyLimit: "",
        resetPeriod: "n/a",
        expiration: "none"
    });

    const apiKeysQuery = useQuery({
        queryKey: ["api-keys"],
        queryFn: async () => {
            const response = await elysiaClient["api-keys"].get();
            if (response.error) throw new Error("Failed to fetch API keys");
            return response.data;
        },
    });

    const createMutation = useMutation({
        mutationFn: async (data: { name: string, monthlyLimit?: number, expiresAt?: string }) => {
            const response = await elysiaClient["api-keys"].post(data);
            if (response.error) {
                const errValue = response.error.value as { message?: string } | undefined;
                throw new Error(errValue?.message || "Failed to create API key");
            }
            return response.data;
        },
        onSuccess: (data) => {
            setNewlyCreatedKey(data?.apiKey ?? null);
            setIsModalOpen(false);
            setFormData({ name: "", monthlyLimit: "", resetPeriod: "n/a", expiration: "none" });
            queryClient.invalidateQueries({ queryKey: ["api-keys"] });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            const response = await elysiaClient["api-keys"]({ id }).delete();
            if (response.error) {
                const errValue = response.error.value as { message?: string } | undefined;
                throw new Error(errValue?.message || "Failed to delete API key");
            }
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["api-keys"] });
        },
    });

    const copyToClipboard = async (text: string, id: string) => {
        await navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const toggleReveal = (id: string) => {
        setRevealedKeys((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const apiKeys = ((apiKeysQuery.data as any)?.apiKeys ?? (apiKeysQuery.data as any)?.found?.apiKeys ?? [])
        .filter((key: any) => key.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const handleCreateSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        let expiresAt: string | undefined;
        if (formData.expiration !== "none") {
            const date = new Date();
            const days = parseInt(formData.expiration);
            date.setDate(date.getDate() + days);
            expiresAt = date.toISOString();
        }

        createMutation.mutate({
            name: formData.name,
            monthlyLimit: formData.monthlyLimit ? parseFloat(formData.monthlyLimit) : undefined,
            expiresAt
        });
    };

    return (
        <DashboardLayout>
            <div className="space-y-6 max-w-7xl mx-auto px-4 py-6 relative">
                {/* Modal Overlay */}
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                        <div 
                            className="bg-[#141414] border border-border/50 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="px-6 py-4 border-b border-border/10 flex items-center justify-between">
                                <h3 className="text-lg font-semibold">Create API Key</h3>
                                <button 
                                    onClick={() => setIsModalOpen(false)}
                                    className="p-1 hover:bg-white/5 rounded-full transition-colors"
                                >
                                    <Plus className="size-5 rotate-45 text-muted-foreground" />
                                </button>
                            </div>
                            
                            <form onSubmit={handleCreateSubmit} className="p-6 space-y-6">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <label className="text-sm font-medium text-foreground/90">Name</label>
                                        <Info className="size-3.5 text-muted-foreground/50" />
                                    </div>
                                    <Input 
                                        placeholder="e.g. Chatbot Key"
                                        className="bg-[#1c1c1c] border-border/20 h-11 focus:border-primary/50"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                        autoFocus
                                    />
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <label className="text-sm font-medium text-foreground/90">Credit limit (optional)</label>
                                        <Info className="size-3.5 text-muted-foreground/50" />
                                    </div>
                                    <Input 
                                        placeholder="Leave blank for unlimited"
                                        type="number"
                                        className="bg-[#1c1c1c] border-border/20 h-11 focus:border-primary/50"
                                        value={formData.monthlyLimit}
                                        onChange={(e) => setFormData({ ...formData, monthlyLimit: e.target.value })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <label className="text-sm font-medium text-foreground/90">Reset limit every...</label>
                                        <Info className="size-3.5 text-muted-foreground/50" />
                                    </div>
                                    <select 
                                        className="w-full bg-[#1c1c1c] border border-border/20 rounded-md h-11 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50"
                                        value={formData.resetPeriod}
                                        onChange={(e) => setFormData({ ...formData, resetPeriod: e.target.value })}
                                    >
                                        <option value="n/a">N/A</option>
                                        <option value="monthly">Monthly</option>
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <label className="text-sm font-medium text-foreground/90">Expiration</label>
                                        <Info className="size-3.5 text-muted-foreground/50" />
                                    </div>
                                    <select 
                                        className="w-full bg-[#1c1c1c] border border-border/20 rounded-md h-11 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50"
                                        value={formData.expiration}
                                        onChange={(e) => setFormData({ ...formData, expiration: e.target.value })}
                                    >
                                        <option value="none">No expiration</option>
                                        <option value="7">7 days</option>
                                        <option value="30">30 days</option>
                                        <option value="60">60 days</option>
                                        <option value="90">90 days</option>
                                    </select>
                                </div>

                                <div className="flex justify-end pt-4">
                                    <Button 
                                        type="submit"
                                        disabled={createMutation.isPending}
                                        className="bg-[#1c1c1c] hover:bg-[#2c2c2c] text-white border border-border/50 px-8 h-10 font-medium transition-all"
                                    >
                                        {createMutation.isPending ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                                        Create
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Header */}
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">API Keys</h1>
                    <p className="text-muted-foreground text-sm">
                        Create and manage your API keys.
                    </p>
                </div>

                {/* Newly Created Key Alert */}
                {newlyCreatedKey && (
                    <div className="flex items-center justify-between gap-3 text-sm text-emerald-400 bg-emerald-500/5 border border-emerald-500/20 rounded-lg px-4 py-3 animate-in fade-in slide-in-from-top-4">
                        <div className="flex items-center gap-3 min-w-0">
                            <CheckCircle2 className="size-4 shrink-0" />
                            <p className="truncate">Key created! Copy it now: <code className="bg-emerald-500/10 px-1.5 py-0.5 rounded ml-2 font-mono">{newlyCreatedKey}</code></p>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 shrink-0"
                            onClick={() => copyToClipboard(newlyCreatedKey, "new")}
                        >
                            {copiedId === "new" ? <CheckCircle2 className="size-4 mr-2" /> : <Copy className="size-4 mr-2" />}
                            Copy
                        </Button>
                    </div>
                )}

                {/* Action Bar */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <span className="text-sm font-medium text-foreground/80">Manage your keys to access all models</span>
                        <Info className="size-4 opacity-50" />
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <div className="relative flex-1 sm:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name..."
                                className="pl-9 bg-muted/30 border-border/50 h-9"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <Button 
                            onClick={() => setIsModalOpen(true)}
                            disabled={createMutation.isPending}
                            className="bg-[#5c69f2] hover:bg-[#4a56d9] text-white px-6 h-9 font-medium"
                        >
                            {createMutation.isPending ? <Loader2 className="size-4 animate-spin mr-2" /> : <Plus className="size-4 mr-2" />}
                            Create
                        </Button>
                    </div>
                </div>

                {/* Table Container */}
                <div className="rounded-xl border border-border/50 bg-[#0a0a0a] overflow-hidden">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-border/50 bg-muted/5">
                                <th className="w-12 px-4 py-3">
                                    <div className="size-4 rounded border border-border/50 bg-muted/30 flex items-center justify-center">
                                        <div className="size-2 rounded-sm bg-primary opacity-0" />
                                    </div>
                                </th>
                                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Key</th>
                                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Guardrails</th>
                                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Expires</th>
                                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Last Used</th>
                                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Usage</th>
                                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Limit</th>
                                <th className="w-12 px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/30">
                            {apiKeysQuery.isLoading ? (
                                <tr>
                                    <td colSpan={8} className="py-20 text-center text-muted-foreground">
                                        <Loader2 className="size-6 animate-spin mx-auto mb-4 opacity-20" />
                                        <p className="text-sm">Loading API keys...</p>
                                    </td>
                                </tr>
                            ) : apiKeys.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="py-20 text-center">
                                        <div className="size-12 rounded-full bg-muted/20 flex items-center justify-center mx-auto mb-4">
                                            <Search className="size-6 text-muted-foreground/40" />
                                        </div>
                                        <p className="text-muted-foreground text-sm">No keys found matching your search.</p>
                                    </td>
                                </tr>
                            ) : (
                                apiKeys.map((key : any) => (
                                    <tr key={key.id} className="hover:bg-muted/5 transition-colors group">
                                        <td className="px-4 py-4">
                                            <div className="size-4 rounded border border-border/50 group-hover:border-primary/50 bg-muted/30 flex items-center justify-center transition-colors">
                                                <div className="size-2 rounded-sm bg-primary opacity-0" />
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="space-y-1">
                                                <div className="font-semibold text-foreground flex items-center gap-2">
                                                    {key.name}
                                                    {key.disabled && <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground uppercase tracking-tighter">Disabled</span>}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <code className="text-xs text-muted-foreground/60 font-mono">
                                                        {revealedKeys.has(key.id) ? key.apiKey : (key.keyPreview || "sk-or-v1-xxx...xxxx")}
                                                    </code>
                                                    <button 
                                                        onClick={() => toggleReveal(key.id)}
                                                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-foreground text-muted-foreground/40"
                                                    >
                                                        {revealedKeys.has(key.id) ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
                                                    </button>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-4 text-xs font-medium">
                                                <div className={`flex items-center gap-1.5 ${key.guardrailAccount ? 'text-foreground' : 'text-muted-foreground/30'}`}>
                                                    <Shield className="size-3.5" />
                                                    <span>Account</span>
                                                </div>
                                                <div className={`flex items-center gap-1.5 ${key.guardrailWorkspace ? 'text-foreground' : 'text-muted-foreground/30'}`}>
                                                    <Globe className="size-3.5" />
                                                    <span>Workspace</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 text-sm text-muted-foreground/80">
                                            {key.expiresAt ? new Date(key.expiresAt).toLocaleDateString() : "Never"}
                                        </td>
                                        <td className="px-4 py-4 text-sm text-muted-foreground/80">
                                            {key.lastUsed ? new Date(key.lastUsed).toLocaleDateString() : "Never"}
                                        </td>
                                        <td className="px-4 py-4 font-mono font-semibold text-foreground">
                                            ${(key.usageAmount ?? 0).toFixed(3)}
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium text-muted-foreground/80">
                                                    {key.monthlyLimit ? `$${key.monthlyLimit}` : "unlimited"}
                                                </span>
                                                <div className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-muted/50 text-muted-foreground border border-border/50 tracking-tighter">
                                                    TOTAL
                                                </div>
                                            </div>
                                            <div className="w-24 h-1 bg-muted/30 rounded-full mt-2 overflow-hidden">
                                                <div 
                                                    className="h-full bg-foreground/10" 
                                                    style={{ width: key.monthlyLimit ? `${Math.min((key.usageAmount / key.monthlyLimit) * 100, 100)}%` : '0%' }}
                                                />
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <Button variant="ghost" size="icon" className="text-muted-foreground/40 hover:text-foreground">
                                                <MoreVertical className="size-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {createMutation.isError && (
                    <div className="flex items-start gap-3 text-sm text-destructive bg-destructive/5 border border-destructive/20 rounded-lg px-4 py-3">
                        <AlertCircle className="size-4 shrink-0 mt-0.5" />
                        <span>{createMutation.error?.message || "Failed to create key."}</span>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
