import { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
    ChevronLeft,
    ChevronRight,
    IndianRupee,
    LayoutDashboard,
    LogOut,
    Wallet,
    FileBarChart,
    ListTodo,
    Settings,
    Sparkles,
    Moon,
    Sun,
    Menu,
    X,
} from "lucide-react";
import { useAuthStore } from "@/stores/auth.store";
import { useThemeStore } from "@/stores/theme.store";
import { Button } from "@/components/ui/button";

const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: IndianRupee, label: "Expenses", path: "/expenses" },
    { icon: Wallet, label: "Budgets", path: "/budgets" },
    { icon: ListTodo, label: "Todos", path: "/todos" },
    { icon: FileBarChart, label: "Reports", path: "/reports" },
];

export default function AppLayout() {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, clearAuth } = useAuthStore();
    // Initialize theme on mount
    useThemeStore();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));

    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    const handleLogout = () => {
        clearAuth();
        navigate("/login", { replace: true });
    };

    const toggleTheme = () => {
        const next = !dark;
        document.documentElement.classList.toggle("dark", next);
        localStorage.setItem("theme", next ? "dark" : "light");
        setDark(next);
    };

    const initials = user?.name
        ? user.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)
        : "U";

    const sidebarContent = (
        <>
            {/* Logo */}
            <div className="flex h-16 items-center gap-3 px-4">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary to-chart-4 text-white shadow-lg shadow-primary/25">
                    <Sparkles className="size-4" />
                </div>
                {!collapsed && (
                    <span className="text-base font-bold tracking-tight text-foreground">
                        Expense<span className="text-primary">Tracker</span>
                    </span>
                )}
            </div>

            {/* User card */}
            <div className={`pb-5 ${collapsed ? "px-1.5" : "px-3"}`}>
                <div
                    className={`flex items-center gap-3 rounded-xl border border-border/40 bg-muted/40 ${
                        collapsed ? "justify-center p-1.5" : "p-2.5"
                    }`}
                >
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary/20 to-chart-4/20 text-sm font-bold text-primary overflow-hidden">
                        {user?.profilePhoto ? (
                            <img src={user.profilePhoto} alt={user.name} className="size-full object-cover" />
                        ) : (
                            initials
                        )}
                    </div>
                    {!collapsed && (
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-foreground">
                                {user?.name || "User"}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Nav items */}
            <nav className="flex-1 space-y-2 overflow-y-auto pl-3 pt-2">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`group relative flex items-center gap-3 rounded-l-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                                active
                                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                            } ${collapsed ? "justify-center px-0" : ""}`}
                        >
                            <Icon className={`size-4.5 shrink-0 transition-transform duration-200 ${!active ? "group-hover:scale-110" : ""}`} />
                            {!collapsed && item.label}
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom actions */}
            <div className="space-y-0.5 border-t border-border/50 py-3 pl-3">
                <button
                    onClick={toggleTheme}
                    className={`group relative flex w-full items-center gap-3 rounded-l-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-all duration-200 hover:bg-muted/60 hover:text-foreground ${
                        collapsed ? "justify-center px-0" : ""
                    }`}
                >
                    {dark ? <Sun className="size-4.5 shrink-0" /> : <Moon className="size-4.5 shrink-0" />}
                    {!collapsed && (dark ? "Light Mode" : "Dark Mode")}
                </button>
                <Link
                    to="/settings"
                    className={`group relative flex w-full items-center gap-3 rounded-l-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                        location.pathname === "/settings"
                            ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    } ${collapsed ? "justify-center px-0" : ""}`}
                >
                    <Settings className={`size-4.5 shrink-0 transition-transform duration-200 ${location.pathname !== "/settings" ? "group-hover:scale-110" : ""}`} />
                    {!collapsed && "Settings"}
                </Link>
                <button
                    onClick={handleLogout}
                    className={`group relative flex w-full items-center gap-3 rounded-l-xl px-3 py-2.5 text-sm font-medium text-destructive transition-all duration-200 hover:bg-destructive/10 ${
                        collapsed ? "justify-center px-0" : ""
                    }`}
                >
                    <LogOut className="size-4.5 shrink-0" />
                    {!collapsed && "Log Out"}
                </button>
            </div>
        </>
    );

    return (
        <div className="flex h-screen overflow-hidden bg-background">
            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Mobile sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-65 flex-col border-r border-border/50 bg-card transition-transform duration-300 dark:border-border/30 dark:bg-card/95 lg:hidden ${
                    mobileOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <button
                    onClick={() => setMobileOpen(false)}
                    className="absolute right-3 top-4 flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                >
                    <X className="size-4" />
                </button>
                {sidebarContent}
            </aside>

            {/* Desktop sidebar */}
            <aside
                className={`relative hidden flex-col border-r border-border/50 bg-card/80 backdrop-blur-sm transition-all duration-300 dark:border-border/30 dark:bg-card/60 lg:flex ${
                    collapsed ? "w-17" : "w-62.5"
                }`}
            >
                {sidebarContent}
                <button
                    onClick={() => setCollapsed((c) => !c)}
                    className="absolute -right-3.5 top-20 z-10 flex h-7 w-3.5 items-center justify-center rounded-r-full border border-l-0 border-border/50 bg-card text-muted-foreground shadow-sm transition-all duration-200 hover:text-foreground dark:bg-muted"
                >
                    {collapsed ? <ChevronRight className="size-3" /> : <ChevronLeft className="size-3" />}
                </button>
            </aside>

            {/* Main content area */}
            <main className="flex flex-1 flex-col overflow-hidden">
                {/* Mobile top bar */}
                <div className="flex h-14 items-center gap-3 border-b border-border/50 bg-card/50 px-4 backdrop-blur-sm dark:border-border/30 dark:bg-card/40 lg:hidden">
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setMobileOpen(true)}
                    >
                        <Menu className="size-5" />
                    </Button>
                    <div className="flex items-center gap-2">
                        <div className="flex size-7 items-center justify-center rounded-lg bg-linear-to-br from-primary to-chart-4 text-white">
                            <Sparkles className="size-3" />
                        </div>
                        <span className="text-sm font-bold tracking-tight">
                            Expense<span className="text-primary">Tracker</span>
                        </span>
                    </div>
                </div>

                <div className="flex-1 overflow-hidden">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
