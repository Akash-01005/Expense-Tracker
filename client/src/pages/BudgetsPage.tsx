import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { budgetService } from "@/services/budget.service";
import { getCategoryConfig } from "@/lib/categories";
import BudgetFormDialog from "@/components/budget/BudgetFormDialog";
import type { Budget } from "@/types/budget";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const formatCurrency = (value: number) =>
    `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value)}`;

export default function BudgetsPage() {
    const queryClient = useQueryClient();
    const currentDate = new Date();
    const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
    const [createOpen, setCreateOpen] = useState(false);
    const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

    const spendingQuery = useQuery({
        queryKey: ["budgets-spending", selectedMonth, selectedYear],
        queryFn: () => budgetService.getBudgetsWithSpending(selectedMonth, selectedYear),
    });

    const summaryQuery = useQuery({
        queryKey: ["budget-summary", selectedMonth, selectedYear],
        queryFn: () => budgetService.getBudgetSummary(selectedMonth, selectedYear),
    });

    const deleteMutation = useMutation({
        mutationFn: budgetService.deleteBudget,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["budgets"] });
            queryClient.invalidateQueries({ queryKey: ["budgets-spending"] });
            queryClient.invalidateQueries({ queryKey: ["budget-summary"] });
        },
    });

    const handleDelete = (id: string) => {
        if (confirm("Delete this budget?")) {
            deleteMutation.mutate(id);
        }
    };

    const budgets = spendingQuery.data?.budgets ?? [];
    const summary = summaryQuery.data;

    const years = useMemo(
        () => Array.from({ length: 5 }, (_, i) => currentDate.getFullYear() - 2 + i),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        []
    );

    return (
        <div className="page-container flex flex-col overflow-hidden!">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="page-header mb-0">
                    <h1 className="page-title">Budgets</h1>
                    <p className="page-description">
                        Set and track category budgets for {MONTHS[selectedMonth - 1]} {selectedYear}
                    </p>
                </div>
                <div className="flex items-center gap-2">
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
                    <Button className="bg-emerald-600 text-white shadow-none hover:bg-emerald-700" onClick={() => setCreateOpen(true)}>
                        <Plus className="mr-1.5 size-4" />
                        Add Budget
                    </Button>
                </div>
            </div>

            {/* Summary cards */}
            {summary && (
                <div className="mb-8 grid gap-4 sm:grid-cols-3">
                    <div className="stat-card">
                        <p className="text-sm font-medium text-muted-foreground">Total Budget</p>
                        <p className="mt-2 text-2xl font-bold tracking-tight">{formatCurrency(summary.totalBudget)}</p>
                    </div>
                    <div className="stat-card">
                        <p className="text-sm font-medium text-muted-foreground">Total Spent</p>
                        <p className="mt-2 text-2xl font-bold tracking-tight">{formatCurrency(summary.totalSpent)}</p>
                        <div className="mt-3">
                            <Progress value={summary.overallPercentage} className="h-2" />
                        </div>
                        <p className="mt-1.5 text-xs text-muted-foreground">
                            {summary.overallPercentage.toFixed(1)}% used
                        </p>
                    </div>
                    <div className="stat-card">
                        <p className="text-sm font-medium text-muted-foreground">Remaining</p>
                        <p className={`mt-2 text-2xl font-bold tracking-tight ${summary.totalRemaining < 0 ? "text-destructive" : ""}`}>
                            {formatCurrency(summary.totalRemaining)}
                        </p>
                    </div>
                </div>
            )}

            {/* Budget list */}
            <div className="min-h-0 flex-1 overflow-y-auto pb-4 pr-2">
            {budgets.length === 0 ? (
                <div className="data-card">
                    <div className="empty-state">
                        <div className="icon-box bg-muted text-muted-foreground">
                            <Wallet className="size-5" />
                        </div>
                        <p className="text-sm text-muted-foreground">
                            No budgets set for this month. Create your first budget to start tracking.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {budgets.map((budget) => {
                        const overBudget = budget.remaining < 0;
                        const pct = Math.min(budget.percentage, 100);
                        const catCfg = getCategoryConfig(budget.category);
                        const CatIcon = catCfg.icon;
                        return (
                            <div
                                key={budget._id}
                                className="group rounded-2xl border border-border/50 bg-card p-5 shadow-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/4 hover:-translate-y-0.5"
                            >
                                <div className="mb-4 flex items-center justify-between">
                                    <div className="flex items-center gap-2.5">
                                        <div className={`icon-box ${overBudget ? "bg-destructive/10 text-destructive" : catCfg.bg + " " + catCfg.color}`}>
                                            <CatIcon className="size-4.5" />
                                        </div>
                                        <h3 className="text-sm font-semibold text-foreground">
                                            {budget.category}
                                        </h3>
                                    </div>
                                    <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                                        <Button
                                            variant="ghost"
                                            size="icon-sm"
                                            className="size-7 rounded-lg"
                                            onClick={() =>
                                                setEditingBudget({
                                                    _id: budget._id,
                                                    userId: budget.userId,
                                                    category: budget.category,
                                                    amount: budget.amount,
                                                    month: budget.month,
                                                    year: budget.year,
                                                    createdAt: budget.createdAt,
                                                    updatedAt: budget.updatedAt,
                                                })
                                            }
                                        >
                                            <Pencil className="size-3.5" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon-sm"
                                            className="size-7 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            onClick={() => handleDelete(budget._id)}
                                            disabled={deleteMutation.isPending}
                                        >
                                            <Trash2 className="size-3.5" />
                                        </Button>
                                    </div>
                                </div>

                                <div className="mb-2.5 flex items-baseline justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        {formatCurrency(budget.spent)} <span className="text-muted-foreground/50">/</span> {formatCurrency(budget.amount)}
                                    </span>
                                    <span className={`text-xs font-bold ${overBudget ? "text-destructive" : pct > 75 ? "text-chart-3" : "text-chart-2"}`}>
                                        {budget.percentage.toFixed(0)}%
                                    </span>
                                </div>

                                <Progress value={pct} className="h-2.5" />

                                <p className={`mt-2.5 text-xs font-medium ${overBudget ? "text-destructive" : "text-muted-foreground"}`}>
                                    {overBudget
                                        ? `Over budget by ${formatCurrency(Math.abs(budget.remaining))}`
                                        : `${formatCurrency(budget.remaining)} remaining`}
                                </p>
                            </div>
                        );
                    })}
                </div>
            )}
            </div>

            <BudgetFormDialog
                open={createOpen}
                onOpenChange={setCreateOpen}
                defaultMonth={selectedMonth}
                defaultYear={selectedYear}
            />
            {editingBudget && (
                <BudgetFormDialog
                    open={!!editingBudget}
                    onOpenChange={(open) => !open && setEditingBudget(null)}
                    budget={editingBudget}
                    defaultMonth={selectedMonth}
                    defaultYear={selectedYear}
                />
            )}
        </div>
    );
}
