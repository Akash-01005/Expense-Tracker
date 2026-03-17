import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search, Pencil, Trash2, ArrowUpDown, Receipt } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { expenseService } from "@/services/expense.service";
import { ExpenseCategory } from "@/types/expense";
import type { Expense } from "@/types/expense";
import { getCategoryConfig } from "@/lib/categories";
import ExpenseFormDialog from "@/components/expense/ExpenseFormDialog";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const formatCurrency = (value: number) =>
    `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(value)}`;

const REFRESH_KEYS = [
    ["expenses"],
    ["dashboard-stats"],
    ["category-expenses"],
    ["monthly-expenses"],
    ["budget-summary"],
    ["budgets-spending"],
] as const;

export default function ExpensesPage() {
    const queryClient = useQueryClient();
    const currentDate = new Date();
    const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
    const [searchQuery, setSearchQuery] = useState("");
    const [filterCategory, setFilterCategory] = useState("");
    const [sortField, setSortField] = useState<"date" | "amount">("date");
    const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
    const [createOpen, setCreateOpen] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

    const expensesQuery = useQuery({
        queryKey: ["expenses", selectedMonth, selectedYear],
        queryFn: () => expenseService.getExpenses({ month: selectedMonth, year: selectedYear }),
    });

    const deleteMutation = useMutation({
        mutationFn: expenseService.deleteExpense,
        onSuccess: async () => {
            await Promise.all(
                REFRESH_KEYS.map((qk) => queryClient.invalidateQueries({ queryKey: [...qk] }))
            );
        },
    });

    const handleDelete = (id: string) => {
        if (confirm("Are you sure you want to delete this expense?")) {
            deleteMutation.mutate(id);
        }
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
        let list = expensesQuery.data?.expenses ?? [];
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter(
                (e) =>
                    e.item.toLowerCase().includes(q) ||
                    (e.notes?.toLowerCase().includes(q) ?? false)
            );
        }
        if (filterCategory) {
            list = list.filter((e) => e.category === filterCategory);
        }
        const sorted = [...list].sort((a, b) => {
            if (sortField === "date") {
                return sortDir === "desc"
                    ? new Date(b.date).getTime() - new Date(a.date).getTime()
                    : new Date(a.date).getTime() - new Date(b.date).getTime();
            }
            return sortDir === "desc" ? b.amount - a.amount : a.amount - b.amount;
        });
        return sorted;
    }, [expensesQuery.data?.expenses, searchQuery, filterCategory, sortField, sortDir]);

    const totalFiltered = filtered.reduce((s, e) => s + e.amount, 0);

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
                    <h1 className="page-title">Expenses</h1>
                    <p className="page-description">
                        Manage all your expenses for {MONTHS[selectedMonth - 1]} {selectedYear}
                    </p>
                </div>
                <Button onClick={() => setCreateOpen(true)}>
                    <Plus className="mr-1.5 size-4" />
                    Add Expense
                </Button>
            </div>

            {/* Filters bar */}
            <div className="mb-5 flex flex-wrap items-center gap-2">
                <div className="relative min-w-50 flex-1 sm:max-w-xs">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/50" />
                    <Input
                        placeholder="Search expenses..."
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
                    <span className="font-bold text-foreground">{filtered.length}</span>
                    <span className="text-muted-foreground">expenses</span>
                    <span className="mx-1 text-border">|</span>
                    <span className="font-bold text-foreground">{formatCurrency(totalFiltered)}</span>
                </div>
            </div>

            {/* Expense table */}
            <div className="table-container flex min-h-0 flex-1 flex-col">
                <div className="flex-1 overflow-y-auto pr-1" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                    <table className="w-full min-w-175">
                        <thead>
                            <tr className="border-b border-border/40 bg-card sticky top-0 z-10">
                                <th className="table-header-cell">Item</th>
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
                                    <td colSpan={5} className="px-5 py-16">
                                        <div className="empty-state">
                                            <div className="icon-box bg-muted text-muted-foreground">
                                                <Receipt className="size-5" />
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                No expenses found. Add your first one to get started.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((expense) => {
                                    const catCfg = getCategoryConfig(expense.category);
                                    const CatIcon = catCfg.icon;
                                    return (
                                    <tr key={expense._id} className="table-row">
                                        <td className="table-cell">
                                            <div className="flex items-center gap-3">
                                                <div className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${catCfg.bg}`}>
                                                    <CatIcon className={`size-4 ${catCfg.color}`} />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-medium text-foreground">
                                                        {expense.item}
                                                    </p>
                                                    {expense.notes && (
                                                        <p className="truncate text-xs text-muted-foreground">
                                                            {expense.notes}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="table-cell">
                                            <span className="category-badge">
                                                {expense.category}
                                            </span>
                                        </td>
                                        <td className="table-cell text-sm text-muted-foreground">
                                            {formatDate(expense.date)}
                                        </td>
                                        <td className="table-cell text-right text-sm font-semibold text-foreground">
                                            {formatCurrency(expense.amount)}
                                        </td>
                                        <td className="table-cell">
                                            <div className="flex items-center justify-center gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    onClick={() => setEditingExpense(expense)}
                                                    className="size-8 rounded-lg"
                                                >
                                                    <Pencil className="size-3.5" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    onClick={() => handleDelete(expense._id)}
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

            <ExpenseFormDialog open={createOpen} onOpenChange={setCreateOpen} />
            {editingExpense && (
                <ExpenseFormDialog
                    open={!!editingExpense}
                    onOpenChange={(open) => !open && setEditingExpense(null)}
                    expense={editingExpense}
                />
            )}
        </div>
    );
}
