import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
    ArrowDownRight,
    ArrowLeftRight,
    ArrowUpRight,
    IndianRupee,
    Plus,
    TrendingUp,
    Wallet,
} from "lucide-react";
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { expenseService } from "@/services/expense.service";
import { budgetService } from "@/services/budget.service";
import { getCategoryConfig } from "@/lib/categories";
import { useThemeStore } from "@/stores/theme.store";
import ExpenseFormDialog from "@/components/expense/ExpenseFormDialog";
import BudgetFormDialog from "@/components/budget/BudgetFormDialog";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const ACCENT_COLORS = ["#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6", "#ef4444", "#14b8a6", "#f97316", "#6366f1"];

const getCssVar = (name: string) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const getPieColors = () => {
    const primary = getCssVar("--primary");
    return [primary || "#16a34a", ...ACCENT_COLORS];
};

const formatCurrency = (value?: number) =>
    `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value ?? 0)}`;

const formatAxisValue = (value: number): string => {
    if (value >= 1000) {
        const compact = value / 1000;
        return `${Number.isInteger(compact) ? compact : compact.toFixed(1)}k`;
    }
    return `${Math.round(value)}`;
};

export default function DashboardPage() {
    const themeColor = useThemeStore((s) => s.color);
    const pieColors = useMemo(() => getPieColors(), [themeColor]);

    const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
    const [budgetDialogOpen, setBudgetDialogOpen] = useState(false);

    const currentDate = new Date();
    const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

    const dashboardStatsQuery = useQuery({
        queryKey: ["dashboard-stats", selectedMonth, selectedYear],
        queryFn: () => expenseService.getDashboardStats(selectedMonth, selectedYear),
    });

    const expensesQuery = useQuery({
        queryKey: ["expenses", selectedMonth, selectedYear],
        queryFn: () => expenseService.getExpenses({ month: selectedMonth, year: selectedYear }),
    });

    const monthlyQuery = useQuery({
        queryKey: ["monthly-expenses", selectedYear],
        queryFn: () => expenseService.getMonthlyExpenses(selectedYear),
    });

    const budgetSummaryQuery = useQuery({
        queryKey: ["budget-summary", selectedMonth, selectedYear],
        queryFn: () => budgetService.getBudgetSummary(selectedMonth, selectedYear),
    });

    const yearlyExpensesQuery = useQuery({
        queryKey: ["expenses-yearly", selectedYear],
        queryFn: () => expenseService.getExpenses({ year: selectedYear }),
    });

    const dashboardStats = dashboardStatsQuery.data;
    const expensesData = expensesQuery.data;
    const monthlyData = monthlyQuery.data;
    const budgetSummary = budgetSummaryQuery.data;

    const monthlySeries = useMemo(
        () =>
            MONTHS.map((label, index) => {
                const monthNumber = index + 1;
                const found = monthlyData?.monthlyExpenses.find((item) => item.month === monthNumber);
                return { month: label, amount: found?.totalExpense ?? 0 };
            }),
        [monthlyData?.monthlyExpenses]
    );

    const maxMonthly = Math.max(...monthlySeries.map((e) => e.amount), 0);
    const yAxisMax = maxMonthly > 0 ? Math.ceil((maxMonthly * 1.25) / 100) * 100 : 100;

    const thisMonthSpend = dashboardStats?.totalExpense ?? 0;
    const prevMonthSpend =
        selectedMonth === 1
            ? monthlySeries[11]?.amount ?? 0
            : monthlySeries[selectedMonth - 2]?.amount ?? 0;
    const spendChange = prevMonthSpend > 0 ? ((thisMonthSpend - prevMonthSpend) / prevMonthSpend) * 100 : 0;
    const spendUp = spendChange >= 0;

    const totalBudget = budgetSummary?.totalBudget ?? 0;
    const totalRemaining = budgetSummary?.totalRemaining ?? 0;
    const budgetUsedPct = totalBudget > 0 ? ((budgetSummary?.totalSpent ?? 0) / totalBudget) * 100 : 0;

    const yearlyCategories = useMemo(() => {
        const expenses = yearlyExpensesQuery.data?.expenses ?? [];
        const catMap: Record<string, number> = {};
        let total = 0;
        for (const exp of expenses) {
            catMap[exp.category] = (catMap[exp.category] ?? 0) + exp.amount;
            total += exp.amount;
        }
        return Object.entries(catMap)
            .map(([category, amount]) => ({
                category,
                amount,
                percentage: total > 0 ? (amount / total) * 100 : 0,
            }))
            .sort((a, b) => b.amount - a.amount);
    }, [yearlyExpensesQuery.data?.expenses]);

    const years = useMemo(
        () => Array.from({ length: 5 }, (_, i) => currentDate.getFullYear() - 2 + i),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        []
    );

    const statCards = [
        {
            label: "Total Budget",
            value: formatCurrency(totalBudget),
            sub: `${budgetSummary?.budgetCount ?? 0} categories budgeted`,
            icon: Wallet,
            iconBg: "bg-primary/10",
            iconColor: "text-primary",
        },
        {
            label: "Total Spending",
            value: formatCurrency(thisMonthSpend),
            trend: { up: spendUp, value: `${Math.abs(spendChange).toFixed(1)}%`, label: "vs last month" },
            icon: IndianRupee,
            iconBg: "bg-chart-5/10",
            iconColor: "text-chart-5",
        },
        {
            label: "Remaining",
            value: formatCurrency(totalRemaining),
            sub: `${budgetUsedPct.toFixed(0)}% of budget used`,
            icon: TrendingUp,
            iconBg: "bg-chart-2/10",
            iconColor: "text-chart-2",
        },
        {
            label: "Transactions",
            value: dashboardStats?.expenseCount ?? 0,
            sub: "expenses this month",
            icon: ArrowLeftRight,
            iconBg: "bg-chart-3/10",
            iconColor: "text-chart-3",
        },
    ];

    return (
        <div className="page-container">
            {/* Header */}
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="page-header mb-0">
                    <h1 className="page-title">Dashboard</h1>
                    <p className="page-description">
                        Overview for {MONTHS[selectedMonth - 1]} {selectedYear}
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(Number(e.target.value))}
                        className="fancy-select max-w-25"
                    >
                        {MONTHS.map((label, index) => (
                            <option key={label} value={index + 1}>
                                {label}
                            </option>
                        ))}
                    </select>
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        className="fancy-select w-auto!"
                    >
                        {years.map((year) => (
                            <option key={year} value={year}>
                                {year}
                            </option>
                        ))}
                    </select>
                    <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" onClick={() => setBudgetDialogOpen(true)}>
                            <Wallet className="mr-1.5 size-4" />
                            Budget
                        </Button>
                        <Button size="sm" onClick={() => setExpenseDialogOpen(true)}>
                            <Plus className="mr-1.5 size-4" />
                            Expense
                        </Button>
                    </div>
                </div>
            </div>

            {/* Stats cards */}
            <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {statCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div key={card.label} className="stat-card">
                            <div className="mb-4 flex items-center justify-between">
                                <span className="text-sm font-medium text-muted-foreground">{card.label}</span>
                                <div className={`icon-box ${card.iconBg} ${card.iconColor}`}>
                                    <Icon className="size-4.5" />
                                </div>
                            </div>
                            <p className="text-2xl font-bold tracking-tight">{card.value}</p>
                            {card.trend ? (
                                <div className="mt-1.5 flex items-center gap-1.5 text-xs">
                                    {card.trend.up ? (
                                        <span className="inline-flex items-center gap-0.5 rounded-md bg-chart-5/10 px-1.5 py-0.5 font-medium text-chart-5">
                                            <ArrowUpRight className="size-3" />
                                            {card.trend.value}
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-0.5 rounded-md bg-chart-2/10 px-1.5 py-0.5 font-medium text-chart-2">
                                            <ArrowDownRight className="size-3" />
                                            {card.trend.value}
                                        </span>
                                    )}
                                    <span className="text-muted-foreground">{card.trend.label}</span>
                                </div>
                            ) : (
                                <p className="mt-1.5 text-xs text-muted-foreground">{card.sub}</p>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Charts row */}
            <div className="mb-8 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
                {/* Bar chart */}
                <div className="data-card">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h3 className="text-sm font-semibold text-foreground">Monthly Overview</h3>
                            <p className="mt-0.5 text-xs text-muted-foreground">{selectedYear} expense trend</p>
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={monthlySeries} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                            <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} tick={{ fill: "var(--color-muted-foreground)" }} />
                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                fontSize={11}
                                domain={[0, yAxisMax]}
                                tickFormatter={formatAxisValue}
                                tick={{ fill: "var(--color-muted-foreground)" }}
                            />
                            <Tooltip
                                formatter={(value: number | undefined) =>
                                    value !== undefined ? [formatCurrency(value), "Spent"] : ["", ""]
                                }
                                contentStyle={{
                                    borderRadius: 12,
                                    border: "1px solid var(--color-border)",
                                    background: "var(--color-card)",
                                    color: "var(--color-card-foreground)",
                                    fontSize: 12,
                                    boxShadow: "0 8px 24px rgba(0,0,0,.08)",
                                }}
                                itemStyle={{ color: "var(--color-card-foreground)" }}
                                labelStyle={{ color: "var(--color-card-foreground)" }}
                            />
                            <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={36} fill="var(--color-primary)" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Pie chart - yearly */}
                <div className="data-card">
                    <div className="mb-5">
                        <h3 className="text-sm font-semibold text-foreground">By Category</h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">Spending distribution for {selectedYear}</p>
                    </div>
                    {yearlyCategories.length > 0 ? (
                        <div className="flex flex-col items-center">
                            <ResponsiveContainer width="100%" height={200}>
                                <PieChart>
                                    <Pie
                                        data={yearlyCategories.map((c) => ({ name: c.category, value: c.amount }))}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={55}
                                        outerRadius={85}
                                        paddingAngle={3}
                                        dataKey="value"
                                        strokeWidth={0}
                                    >
                                        {yearlyCategories.map((_, index) => (
                                            <Cell key={index} fill={pieColors[index % pieColors.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                        formatter={(value: any) => [formatCurrency(Number(value)), "Spent"]}
                                        contentStyle={{
                                            borderRadius: 12,
                                            border: "1px solid var(--color-border)",
                                            background: "var(--color-card)",
                                            color: "var(--color-card-foreground)",
                                            fontSize: 12,
                                            boxShadow: "0 8px 24px rgba(0,0,0,.08)",
                                        }}
                                        itemStyle={{ color: "var(--color-card-foreground)" }}
                                        labelStyle={{ color: "var(--color-card-foreground)" }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2">
                                {yearlyCategories.map((cat, index) => (
                                    <div key={cat.category} className="flex items-center gap-2 text-xs">
                                        <span
                                            className="size-2.5 rounded-full"
                                            style={{ background: pieColors[index % pieColors.length] }}
                                        />
                                        <span className="text-muted-foreground">{cat.category}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="empty-state h-60">
                            <p className="text-sm text-muted-foreground">No expense data for {selectedYear}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Yearly spending line chart */}
            <div className="mb-8 data-card">
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-semibold text-foreground">Monthly Spending Trend</h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">Cumulative monthly spending for {selectedYear}</p>
                    </div>
                </div>
                <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={monthlySeries} margin={{ top: 4, right: 16, left: -16, bottom: 0 }}>
                        <defs>
                            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.2} />
                                <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                        <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} tick={{ fill: "var(--color-muted-foreground)" }} />
                        <YAxis
                            tickLine={false}
                            axisLine={false}
                            fontSize={11}
                            domain={[0, yAxisMax]}
                            tickFormatter={formatAxisValue}
                            tick={{ fill: "var(--color-muted-foreground)" }}
                        />
                        <Tooltip
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            formatter={(value: any) =>
                                value != null ? [formatCurrency(Number(value)), "Spent"] : ["", ""]
                            }
                            contentStyle={{
                                borderRadius: 12,
                                border: "1px solid var(--color-border)",
                                background: "var(--color-card)",
                                color: "var(--color-card-foreground)",
                                fontSize: 12,
                                boxShadow: "0 8px 24px rgba(0,0,0,.08)",
                            }}
                            itemStyle={{ color: "var(--color-card-foreground)" }}
                            labelStyle={{ color: "var(--color-card-foreground)" }}
                        />
                        <Area
                            type="monotone"
                            dataKey="amount"
                            stroke="var(--color-primary)"
                            strokeWidth={2.5}
                            fill="url(#areaGradient)"
                            dot={{ r: 4, fill: "var(--color-primary)", strokeWidth: 2, stroke: "var(--color-card)" }}
                            activeDot={{ r: 6, fill: "var(--color-primary)", strokeWidth: 2, stroke: "var(--color-card)" }}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Two-column: Recent Transactions + Category Details */}
            <div className="grid gap-4 lg:grid-cols-2">
                {/* Recent transactions - simplified */}
                <div className="data-card">
                    <div className="mb-4">
                        <h3 className="text-sm font-semibold text-foreground">Recent Transactions</h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">Latest expenses this month</p>
                    </div>
                    <div className="space-y-1">
                        {(expensesData?.expenses ?? []).length === 0 ? (
                            <div className="empty-state py-10">
                                <p className="text-sm text-muted-foreground">No expenses recorded yet.</p>
                            </div>
                        ) : (
                            (expensesData?.expenses ?? []).slice(0, 8).map((expense) => {
                                const catCfg = getCategoryConfig(expense.category);
                                const CatIcon = catCfg.icon;
                                return (
                                <div
                                    key={expense._id}
                                    className="flex items-center justify-between rounded-xl px-3 py-2.5 transition-colors hover:bg-muted/30"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${catCfg.bg}`}>
                                            <CatIcon className={`size-4 ${catCfg.color}`} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium text-foreground">{expense.item}</p>
                                            <p className="text-xs text-muted-foreground">{expense.category}</p>
                                        </div>
                                    </div>
                                    <span className="shrink-0 pl-3 text-sm font-semibold text-foreground">
                                        {formatCurrency(expense.amount)}
                                    </span>
                                </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Category details for the year */}
                <div className="data-card">
                    <div className="mb-4">
                        <h3 className="text-sm font-semibold text-foreground">Category Breakdown</h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">Spending by category for {selectedYear}</p>
                    </div>
                    {yearlyCategories.length === 0 ? (
                        <div className="empty-state py-10">
                            <p className="text-sm text-muted-foreground">No category data available.</p>
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {yearlyCategories.map((cat) => {
                                const catCfg = getCategoryConfig(cat.category);
                                const CatIcon = catCfg.icon;
                                return (
                                <div
                                    key={cat.category}
                                    className="flex items-center justify-between rounded-xl px-3 py-2.5 transition-colors hover:bg-muted/30"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${catCfg.bg}`}>
                                            <CatIcon className={`size-4 ${catCfg.color}`} />
                                        </div>
                                        <span className="text-sm font-medium text-foreground">{cat.category}</span>
                                    </div>
                                    <div className="flex items-center gap-3 pl-3">
                                        <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                                            {cat.percentage.toFixed(1)}%
                                        </span>
                                        <span className="text-sm font-semibold text-foreground">{formatCurrency(cat.amount)}</span>
                                    </div>
                                </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            <ExpenseFormDialog open={expenseDialogOpen} onOpenChange={setExpenseDialogOpen} />
            <BudgetFormDialog
                open={budgetDialogOpen}
                onOpenChange={setBudgetDialogOpen}
                defaultMonth={selectedMonth}
                defaultYear={selectedYear}
            />
        </div>
    );
}
