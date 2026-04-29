import { Link, useLocation } from "react-router";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { useElysiaClient } from "@/providers/Eden";
import {
    LayoutDashboard,
    Key,
    Coins,
    Zap,
    LogOut,
    History,
    Layers,
    User,
    Loader2,
} from "lucide-react";

const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "History", href: "/history", icon: History },
    { label: "Models", href: "/models", icon: Layers },
    { label: "API Keys", href: "/api-keys", icon: Key },
    { label: "Credits", href: "/credits", icon: Coins },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
    const location = useLocation();
    const elysiaClient = useElysiaClient();

    const profileQuery = useQuery({
        queryKey: ["user-profile"],
        queryFn: async () => {
            const response = await elysiaClient.auth.profile.get();
            if (response.error) throw new Error("Failed to fetch profile");
            return response.data;
        }
    });

    const user = profileQuery.data;

    return (
        <div className="dark min-h-screen bg-background flex text-foreground">
            {/* Sidebar */}
            <aside className="w-64 border-r border-border/50 flex flex-col bg-card/30">
                {/* Brand */}
                <div className="px-5 h-16 flex items-center gap-2.5 border-b border-border/50">
                    <div className="flex items-center justify-center size-8 rounded-lg bg-primary/10 border border-primary/20">
                        <Zap className="size-3.5 text-primary" />
                    </div>
                    <span className="text-sm font-semibold tracking-tight text-foreground">
                        OpenRouter
                    </span>
                </div>

                {/* Profile Section */}
                <div className="px-5 py-4 border-b border-border/50 bg-muted/10">
                    {profileQuery.isLoading ? (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
                            <Loader2 className="size-3 animate-spin" />
                            Loading profile...
                        </div>
                    ) : user ? (
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <div className="size-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
                                    <User className="size-4 text-primary" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs font-bold truncate">{user.name || "User"}</p>
                                    <p className="text-[10px] text-muted-foreground truncate">{user.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center justify-between px-2 py-1.5 rounded-md bg-background/50 border border-border/30">
                                <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Credits</span>
                                <span className="text-xs font-bold text-emerald-400 tabular-nums">
                                    {user.credits.toLocaleString()}
                                </span>
                            </div>
                        </div>
                    ) : null}
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-3 py-4 space-y-1">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                to={item.href}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                                    isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                                )}
                            >
                                <item.icon className="size-4" />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer */}
                <div className="px-3 py-4 border-t border-border/50">
                    <Link
                        to="/signin"
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
                    >
                        <LogOut className="size-4" />
                        Sign out
                    </Link>
                </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 overflow-auto bg-background/20 backdrop-blur-3xl">
                <div className="max-w-5xl mx-auto px-8 py-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
