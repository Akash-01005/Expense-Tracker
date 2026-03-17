import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    Plus,
    Search,
    ArrowUpDown,
    Pencil,
    Trash2,
    CheckCircle2,
    Circle,
    ListTodo,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { todoService } from "@/services/todo.service";
import { ExpenseCategory } from "@/types/expense";
import type { Todo } from "@/types/todo";
import { getCategoryConfig } from "@/lib/categories";
import TodoFormDialog from "@/components/todo/TodoFormDialog";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const formatCurrency = (value: number) =>
    `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(value)}`;

const REFRESH_KEYS = [
    ["todos"],
    ["expenses"],
    ["expenses-yearly"],
    ["dashboard-stats"],
    ["category-expenses"],
    ["monthly-expenses"],
    ["budget-summary"],
    ["budgets-spending"],
] as const;

export default function TodoPage() {
    const queryClient = useQueryClient();
    const currentDate = new Date();
    const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
    const [searchQuery, setSearchQuery] = useState("");
    const [filterCategory, setFilterCategory] = useState("");
    const [activeTab, setActiveTab] = useState<"all" | "active" | "completed">("active");
    const [sortField, setSortField] = useState<"date" | "amount">("date");
    const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
    const [createOpen, setCreateOpen] = useState(false);
    const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

    const todosQuery = useQuery({
        queryKey: ["todos", selectedMonth, selectedYear],
        queryFn: () => todoService.getTodos({ month: selectedMonth, year: selectedYear }),
    });

    const deleteMutation = useMutation({
        mutationFn: todoService.deleteTodo,
        onSuccess: async () => {
            await Promise.all(
                REFRESH_KEYS.map((qk) => queryClient.invalidateQueries({ queryKey: [...qk] }))
            );
        },
    });

    const toggleMutation = useMutation({
        mutationFn: todoService.toggleTodo,
        onSuccess: async () => {
            await Promise.all(
                REFRESH_KEYS.map((qk) => queryClient.invalidateQueries({ queryKey: [...qk] }))
            );
        },
    });

    const handleDelete = (id: string) => {
        if (confirm("Are you sure you want to delete this todo?")) {
            deleteMutation.mutate(id);
        }
    };

    const handleToggle = (id: string) => {
        toggleMutation.mutate(id);
    };

    const toggleSort = (field: "date" | "amount") => {
        if (sortField === field) {
            setSortDir((d) => (d === "asc" ? "desc" : "asc"));
        } else {
            setSortField(field);
            setSortDir("desc");
        }
    };

    const filtered = useMemo(() => {
        let list = todosQuery.data?.todos ?? [];
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter(
                (t) =>
                    t.title.toLowerCase().includes(q) ||
                    (t.notes?.toLowerCase().includes(q) ?? false)
            );
        }
        if (filterCategory) {
            list = list.filter((t) => t.category === filterCategory);
        }
        if (activeTab === "active") {
            list = list.filter((t) => !t.completed);
        } else if (activeTab === "completed") {
            list = list.filter((t) => t.completed);
        }
        const sorted = [...list].sort((a, b) => {
            // Always show pending first
            if (a.completed !== b.completed) return a.completed ? 1 : -1;
            if (sortField === "date") {
                return sortDir === "desc"
                    ? new Date(b.date).getTime() - new Date(a.date).getTime()
                    : new Date(a.date).getTime() - new Date(b.date).getTime();
            }
            return sortDir === "desc" ? b.amount - a.amount : a.amount - b.amount;
        });
        return sorted;
    }, [todosQuery.data?.todos, searchQuery, filterCategory, activeTab, sortField, sortDir]);

    const totalFiltered = filtered.reduce((s, t) => s + t.amount, 0);
    const allTodos = todosQuery.data?.todos ?? [];
    const pendingCount = allTodos.filter((t) => !t.completed).length;
    const completedCount = allTodos.filter((t) => t.completed).length;

    const years = useMemo(
        () => Array.from({ length: 5 }, (_, i) => currentDate.getFullYear() - 2 + i),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        []
    );

    const formatDate = (d: string) => {
        const date = new Date(d);
        return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    };

    return (
        <div className="page-container flex flex-col overflow-hidden!">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="page-header mb-0">
                    <h1 className="page-title">Todos</h1>
                    <p className="page-description">
                        Manage your spending tasks for {MONTHS[selectedMonth - 1]} {selectedYear}
                    </p>
                </div>
                <Button onClick={() => setCreateOpen(true)}>
                    <Plus className="mr-1.5 size-4" />
                    Add Todo
                </Button>
            </div>

            {/* Filters bar */}
            <div className="mb-5 flex flex-wrap items-center gap-2">
                <div className="relative min-w-50 flex-1 sm:max-w-xs">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/50" />
                    <Input
                        placeholder="Search todos..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>

                <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="fancy-select max-w-40"
                >
                    <option value="">All Categories</option>
                    {Object.values(ExpenseCategory).map((cat) => (
                        <option key={cat} value={cat}>
                            {cat}
                        </option>
                    ))}
                </select>

                <div className="flex items-center rounded-lg border border-border/50 bg-card p-0.5">
                    {(["all", "active", "completed"] as const).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                                activeTab === tab
                                    ? "bg-primary text-primary-foreground shadow-sm"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            {tab === "all" ? `All (${allTodos.length})` : tab === "active" ? `Active (${pendingCount})` : `Completed (${completedCount})`}
                        </button>
                    ))}
                </div>

                <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    className="fancy-select max-w-25"
                >
                    {MONTHS.map((label, i) => (
                        <option key={label} value={i + 1}>
                            {label}
                        </option>
                    ))}
                </select>

                <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="fancy-select w-auto!"
                >
                    {years.map((y) => (
                        <option key={y} value={y}>
                            {y}
                        </option>
                    ))}
                </select>

                <div className="ml-auto flex items-center gap-2 rounded-xl border border-border/50 bg-card px-3 py-2 text-sm">
                    <span className="font-bold text-foreground">{pendingCount}</span>
                    <span className="text-muted-foreground">pending</span>
                    <span className="mx-1 text-border">|</span>
                    <span className="font-bold text-primary">{completedCount}</span>
                    <span className="text-muted-foreground">done</span>
                    <span className="mx-1 text-border">|</span>
                    <span className="font-bold text-foreground">{formatCurrency(totalFiltered)}</span>
                </div>
            </div>

            {/* Todo table */}
            <div className="table-container flex min-h-0 flex-1 flex-col">
                <div className="flex-1 overflow-y-auto pr-1" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
                    <table className="w-full min-w-175">
                        <thead>
                            <tr className="border-b border-border/40 bg-card sticky top-0 z-10">
                                <th className="table-header-cell w-12 text-center">Status</th>
                                <th className="table-header-cell">Title</th>
                                <th className="table-header-cell">Category</th>
                                <th className="table-header-cell">
                                    <button
                                        onClick={() => toggleSort("date")}
                                        className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
                                    >
                                        Date
                                        <ArrowUpDown className={`size-3 ${sortField === "date" ? "text-primary" : ""}`} />
                                    </button>
                                </th>
                                <th className="table-header-cell text-right">
                                    <button
                                        onClick={() => toggleSort("amount")}
                                        className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
                                    >
                                        Amount
                                        <ArrowUpDown className={`size-3 ${sortField === "amount" ? "text-primary" : ""}`} />
                                    </button>
                                </th>
                                <th className="table-header-cell text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-5 py-16">
                                        <div className="empty-state">
                                            <div className="icon-box bg-muted text-muted-foreground">
                                                <ListTodo className="size-5" />
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                No todos found. Add your first one to get started.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((todo) => {
                                    const catCfg = getCategoryConfig(todo.category);
                                    const CatIcon = catCfg.icon;
                                    return (
                                        <tr
                                            key={todo._id}
                                            className={`table-row ${todo.completed ? "opacity-60" : ""}`}
                                        >
                                            <td className="table-cell text-center">
                                                <button
                                                    onClick={() => handleToggle(todo._id)}
                                                    disabled={toggleMutation.isPending}
                                                    className="inline-flex items-center justify-center transition-colors hover:text-primary"
                                                >
                                                    {todo.completed ? (
                                                        <CheckCircle2 className="size-5 text-primary" />
                                                    ) : (
                                                        <Circle className="size-5 text-muted-foreground" />
                                                    )}
                                                </button>
                                            </td>
                                            <td className="table-cell">
                                                <div className="flex items-center gap-3">
                                                    <div className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${catCfg.bg}`}>
                                                        <CatIcon className={`size-4 ${catCfg.color}`} />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className={`truncate text-sm font-medium ${todo.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                                                            {todo.title}
                                                        </p>
                                                        {todo.notes && (
                                                            <p className="truncate text-xs text-muted-foreground">
                                                                {todo.notes}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="table-cell">
                                                <span className="category-badge">
                                                    {todo.category}
                                                </span>
                                            </td>
                                            <td className="table-cell text-sm text-muted-foreground">
                                                {formatDate(todo.date)}
                                            </td>
                                            <td className="table-cell text-right text-sm font-semibold text-foreground">
                                                {formatCurrency(todo.amount)}
                                            </td>
                                            <td className="table-cell">
                                                <div className="flex items-center justify-center gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        onClick={() => setEditingTodo(todo)}
                                                        className="size-8 rounded-lg"
                                                        disabled={todo.completed}
                                                    >
                                                        <Pencil className="size-3.5" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        onClick={() => handleDelete(todo._id)}
                                                        disabled={deleteMutation.isPending}
                                                        className="size-8 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <TodoFormDialog open={createOpen} onOpenChange={setCreateOpen} />
            {editingTodo && (
                <TodoFormDialog
                    open={!!editingTodo}
                    onOpenChange={(open) => !open && setEditingTodo(null)}
                    todo={editingTodo}
                />
            )}
        </div>
    );
}
