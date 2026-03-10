import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, CalendarRange, Download, FileText, BarChart3, FileSpreadsheet } from "lucide-react";
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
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
import { useAuthStore } from "@/stores/auth.store";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PIE_COLORS = ["#16a34a", "#22c55e", "#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6", "#ef4444", "#14b8a6"];

const formatCurrency = (value: number) =>
    `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value)}`;

const formatAxisValue = (value: number): string => {
    if (value >= 1000) {
        const compact = value / 1000;
        return `${Number.isInteger(compact) ? compact : compact.toFixed(1)}k`;
    }
    return `${Math.round(value)}`;
};

export default function ReportsPage() {
    const currentDate = new Date();
    const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
    const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
    const [viewMode, setViewMode] = useState<"monthly" | "yearly">("monthly");
    const user = useAuthStore((s) => s.user);

    const monthlyQuery = useQuery({
        queryKey: ["monthly-expenses", selectedYear],
        queryFn: () => expenseService.getMonthlyExpenses(selectedYear),
    });

    const categoryQuery = useQuery({
        queryKey: ["category-expenses", selectedMonth, selectedYear],
        queryFn: () => expenseService.getCategoryExpenses(selectedMonth, selectedYear),
    });

    const budgetSummaryQuery = useQuery({
        queryKey: ["budget-summary", selectedMonth, selectedYear],
        queryFn: () => budgetService.getBudgetSummary(selectedMonth, selectedYear),
    });

    const expensesQuery = useQuery({
        queryKey: ["expenses", selectedMonth, selectedYear],
        queryFn: () => expenseService.getExpenses({ month: selectedMonth, year: selectedYear }),
    });

    const yearlyExpensesQuery = useQuery({
        queryKey: ["expenses-yearly-report", selectedYear],
        queryFn: () => expenseService.getExpenses({ year: selectedYear }),
    });

    const monthlySeries = useMemo(
        () =>
            MONTHS.map((label, index) => {
                const found = monthlyQuery.data?.monthlyExpenses.find((m) => m.month === index + 1);
                return { month: label, amount: found?.totalExpense ?? 0 };
            }),
        [monthlyQuery.data?.monthlyExpenses]
    );

    const maxMonthly = Math.max(...monthlySeries.map((e) => e.amount), 0);
    const yAxisMax = maxMonthly > 0 ? Math.ceil((maxMonthly * 1.25) / 100) * 100 : 100;

    const pieData = (categoryQuery.data?.categoryExpenses ?? []).map((cat) => ({
        name: cat.category,
        value: cat.totalAmount,
        percentage: cat.percentage,
    }));

    // Build daily spending series for the selected month
    const dailySeries = useMemo(() => {
        const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
        const dayMap: Record<number, number> = {};
        for (let d = 1; d <= daysInMonth; d++) dayMap[d] = 0;

        const expenses = expensesQuery.data?.expenses ?? [];
        for (const exp of expenses) {
            const day = new Date(exp.date).getDate();
            if (day >= 1 && day <= daysInMonth) {
                dayMap[day] += exp.amount;
            }
        }

        return Array.from({ length: daysInMonth }, (_, i) => ({
            day: `${i + 1}`,
            amount: dayMap[i + 1],
        }));
    }, [expensesQuery.data?.expenses, selectedMonth, selectedYear]);

    const maxDaily = Math.max(...dailySeries.map((e) => e.amount), 0);
    const dailyYMax = maxDaily > 0 ? Math.ceil((maxDaily * 1.25) / 100) * 100 : 100;

    // Yearly aggregations
    const yearlyExpenses = yearlyExpensesQuery.data?.expenses ?? [];
    const yearlyTotal = yearlyExpenses.reduce((s, e) => s + e.amount, 0);

    const yearlyCategories = useMemo(() => {
        const catMap: Record<string, { amount: number; count: number }> = {};
        for (const exp of yearlyExpenses) {
            if (!catMap[exp.category]) catMap[exp.category] = { amount: 0, count: 0 };
            catMap[exp.category].amount += exp.amount;
            catMap[exp.category].count += 1;
        }
        return Object.entries(catMap)
            .map(([category, { amount, count }]) => ({
                category,
                amount,
                count,
                percentage: yearlyTotal > 0 ? (amount / yearlyTotal) * 100 : 0,
            }))
            .sort((a, b) => b.amount - a.amount);
    }, [yearlyExpenses, yearlyTotal]);

    const yearlyPieData = yearlyCategories.map((c) => ({
        name: c.category,
        value: c.amount,
    }));

    const years = useMemo(() => {
        const currentYear = currentDate.getFullYear();
        const startYear = user?.createdAt ? new Date(user.createdAt).getFullYear() : currentYear - 2;
        const result: number[] = [];
        for (let y = startYear; y <= currentYear; y++) result.push(y);
        return result;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.createdAt]);

    const handleExportPDF = async () => {
        const { jsPDF } = await import("jspdf");
        const autoTable = (await import("jspdf-autotable")).default;
        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text(`Expense Report - ${MONTHS[selectedMonth - 1]} ${selectedYear}`, 14, 22);

        doc.setFontSize(11);
        doc.setTextColor(100);
        const summary = budgetSummaryQuery.data;
        const totalExpense = categoryQuery.data?.totalExpense ?? 0;
        doc.text(`Total Expenses: ${formatCurrency(totalExpense)}`, 14, 32);
        if (summary) {
            doc.text(`Total Budget: ${formatCurrency(summary.totalBudget)}  |  Remaining: ${formatCurrency(summary.totalRemaining)}`, 14, 38);
        }

        const expenses = expensesQuery.data?.expenses ?? [];
        if (expenses.length > 0) {
            autoTable(doc, {
                startY: 46,
                head: [["Item", "Category", "Date", "Amount (₹)"]],
                body: expenses.map((e) => [
                    e.item,
                    e.category,
                    new Date(e.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
                    e.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 }),
                ]),
                styles: { fontSize: 9 },
                headStyles: { fillColor: [22, 163, 74] },
            });
        }

        doc.save(`expense-report-${selectedYear}-${String(selectedMonth).padStart(2, "0")}.pdf`);
    };

    const handleExportYearlyPDF = async () => {
        const { jsPDF } = await import("jspdf");
        const autoTable = (await import("jspdf-autotable")).default;
        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text(`Yearly Expense Report - ${selectedYear}`, 14, 22);

        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Total Expenses: ${formatCurrency(yearlyTotal)}  |  Transactions: ${yearlyExpenses.length}  |  Categories: ${yearlyCategories.length}`, 14, 32);

        if (yearlyExpenses.length > 0) {
            autoTable(doc, {
                startY: 42,
                head: [["Item", "Category", "Date", "Amount (₹)"]],
                body: yearlyExpenses.map((e) => [
                    e.item,
                    e.category,
                    new Date(e.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
                    e.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 }),
                ]),
                styles: { fontSize: 9 },
                headStyles: { fillColor: [22, 163, 74] },
            });
        }

        doc.save(`expense-report-${selectedYear}-full-year.pdf`);
    };

    const handleExportYearlyCSV = () => {
        if (yearlyExpenses.length === 0) return;
        const header = "Item,Category,Date,Amount\n";
        const rows = yearlyExpenses
            .map((e) => {
                const item = `"${e.item.replace(/"/g, '""')}"`;
                const cat = `"${e.category}"`;
                const date = new Date(e.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
                return `${item},${cat},${date},${e.amount}`;
            })
            .join("\n");
        const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `expenses-${selectedYear}-full-year.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="page-container">
            {/* Header */}
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="page-header mb-0">
                    <h1 className="page-title">Reports</h1>
                    <p className="page-description">Analyze spending patterns and export reports</p>
                </div>

                <div className="flex items-center gap-2">
                    {/* Segmented toggle */}
                    <div className="inline-flex rounded-lg border border-border bg-muted/50 p-1">
                        <button
                            onClick={() => setViewMode("monthly")}
                            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all ${
                                viewMode === "monthly"
                                    ? "bg-background text-foreground shadow-sm"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            <Calendar className="size-3.5" />
                            Monthly
                        </button>
                        <button
                            onClick={() => setViewMode("yearly")}
                            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all ${
                                viewMode === "yearly"
                                    ? "bg-background text-foreground shadow-sm"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            <CalendarRange className="size-3.5" />
                            Yearly
                        </button>
                    </div>

                    {/* Filters & export */}
                    {viewMode === "monthly" && (
                        <select
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(Number(e.target.value))}
                            className="fancy-select max-w-25"
                        >
                            {MONTHS.map((label, i) => (
                                <option key={label} value={i + 1}>{label}</option>
                            ))}
                        </select>
                    )}
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        className="fancy-select w-auto"
                    >
                        {years.map((y) => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>

                    {viewMode === "monthly" ? (
                        <Button variant="outline" onClick={handleExportPDF}>
                            <Download className="mr-1.5 size-4" />
                            Export PDF
                        </Button>
                    ) : (
                        <>
                            <Button variant="outline" onClick={handleExportYearlyPDF}>
                                <FileText className="mr-1.5 size-4" />
                                Year PDF
                            </Button>
                            <Button variant="outline" onClick={handleExportYearlyCSV}>
                                <FileSpreadsheet className="mr-1.5 size-4" />
                                Year CSV
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* ── Monthly View ─────────────────────────── */}
            {viewMode === "monthly" && (
                <>
                    {/* Summary strip */}
                    <div className="mb-8 grid gap-4 sm:grid-cols-3">
                        <div className="stat-card">
                            <p className="text-sm font-medium text-muted-foreground">Total Expenses</p>
                            <p className="mt-2 text-2xl font-bold tracking-tight">
                                {formatCurrency(categoryQuery.data?.totalExpense ?? 0)}
                            </p>
                        </div>
                        <div className="stat-card">
                            <p className="text-sm font-medium text-muted-foreground">Categories Used</p>
                            <p className="mt-2 text-2xl font-bold tracking-tight">{pieData.length}</p>
                        </div>
                        <div className="stat-card">
                            <p className="text-sm font-medium text-muted-foreground">Transactions</p>
                            <p className="mt-2 text-2xl font-bold tracking-tight">{expensesQuery.data?.expenses?.length ?? 0}</p>
                        </div>
                    </div>

                    {/* Charts */}
                    <div className="mb-8 grid gap-4 lg:grid-cols-2">
                        {/* Monthly trend */}
                        <div className="data-card">
                            <h3 className="mb-5 text-sm font-semibold">Monthly Trend ({selectedYear})</h3>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={monthlySeries} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                                    <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} tick={{ fill: "var(--color-muted-foreground)" }} />
                                    <YAxis tickLine={false} axisLine={false} fontSize={11} domain={[0, yAxisMax]} tickFormatter={formatAxisValue} tick={{ fill: "var(--color-muted-foreground)" }} />
                                    <Tooltip
                                        formatter={(value: number) => [formatCurrency(value), "Spent"]}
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

                        {/* Category breakdown */}
                        <div className="data-card">
                            <h3 className="mb-5 text-sm font-semibold">
                                Category Breakdown ({MONTHS[selectedMonth - 1]})
                            </h3>
                            {pieData.length > 0 ? (
                                <div className="flex flex-col items-center">
                                    <ResponsiveContainer width="100%" height={240}>
                                        <PieChart>
                                            <Pie
                                                data={pieData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={95}
                                                paddingAngle={3}
                                                dataKey="value"
                                                strokeWidth={0}
                                            >
                                                {pieData.map((_, i) => (
                                                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                formatter={(value: number) => [formatCurrency(value), "Spent"]}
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
                                            <Legend
                                                verticalAlign="bottom"
                                                formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="empty-state h-70">
                                    <div className="icon-box bg-muted text-muted-foreground">
                                        <BarChart3 className="size-5" />
                                    </div>
                                    <p className="text-sm text-muted-foreground">No expense data for this period</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Daily spending line chart */}
                    <div className="mb-8 data-card">
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-semibold text-foreground">Daily Spending</h3>
                                <p className="mt-0.5 text-xs text-muted-foreground">Day-by-day breakdown for {MONTHS[selectedMonth - 1]} {selectedYear}</p>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={280}>
                            <AreaChart data={dailySeries} margin={{ top: 4, right: 16, left: -16, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="reportAreaGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="var(--color-chart-4)" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="var(--color-chart-4)" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={10} tick={{ fill: "var(--color-muted-foreground)" }} interval={Math.ceil(dailySeries.length / 15)} />
                                <YAxis
                                    tickLine={false}
                                    axisLine={false}
                                    fontSize={11}
                                    domain={[0, dailyYMax]}
                                    tickFormatter={formatAxisValue}
                                    tick={{ fill: "var(--color-muted-foreground)" }}
                                />
                                <Tooltip
                                    labelFormatter={(label) => `${MONTHS[selectedMonth - 1]} ${label}`}
                                    formatter={(value: number) => [formatCurrency(value), "Spent"]}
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
                                    stroke="var(--color-chart-4)"
                                    strokeWidth={2.5}
                                    fill="url(#reportAreaGradient)"
                                    dot={{ r: 3, fill: "var(--color-chart-4)", strokeWidth: 2, stroke: "var(--color-card)" }}
                                    activeDot={{ r: 5, fill: "var(--color-chart-4)", strokeWidth: 2, stroke: "var(--color-card)" }}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Category table */}
                    <div className="table-container">
                        <div className="flex items-center gap-2.5 border-b border-border/40 px-5 py-4">
                            <div className="icon-box bg-muted text-muted-foreground">
                                <FileText className="size-4.5" />
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold">Category Details</h3>
                                <p className="text-xs text-muted-foreground">{MONTHS[selectedMonth - 1]} {selectedYear}</p>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-125">
                                <thead>
                                    <tr className="border-b border-border/40 bg-muted/20">
                                        <th className="table-header-cell">Category</th>
                                        <th className="table-header-cell text-right">Amount</th>
                                        <th className="table-header-cell text-right">Share</th>
                                        <th className="table-header-cell text-right">Transactions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(categoryQuery.data?.categoryExpenses ?? []).length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="px-5 py-14 text-center text-sm text-muted-foreground">
                                                No data available
                                            </td>
                                        </tr>
                                    ) : (
                                        (categoryQuery.data?.categoryExpenses ?? []).map((cat) => {
                                            const catCfg = getCategoryConfig(cat.category);
                                            const CatIcon = catCfg.icon;
                                            return (
                                                <tr key={cat.category} className="table-row">
                                                    <td className="table-cell">
                                                        <div className="flex items-center gap-2.5">
                                                            <div className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${catCfg.bg}`}>
                                                                <CatIcon className={`size-3.5 ${catCfg.color}`} />
                                                            </div>
                                                            <span className="text-sm font-medium">{cat.category}</span>
                                                        </div>
                                                    </td>
                                                    <td className="table-cell text-right text-sm font-semibold">
                                                        {formatCurrency(cat.totalAmount)}
                                                    </td>
                                                    <td className="table-cell text-right">
                                                        <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                                                            {cat.percentage.toFixed(1)}%
                                                        </span>
                                                    </td>
                                                    <td className="table-cell text-right text-sm text-muted-foreground">
                                                        {cat.count}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

            {/* ── Yearly View ─────────────────────────── */}
            {viewMode === "yearly" && (
                <>
                    {/* Yearly summary strip */}
                    <div className="mb-8 grid gap-4 sm:grid-cols-3">
                        <div className="stat-card">
                            <p className="text-sm font-medium text-muted-foreground">Year Total</p>
                            <p className="mt-2 text-2xl font-bold tracking-tight">{formatCurrency(yearlyTotal)}</p>
                        </div>
                        <div className="stat-card">
                            <p className="text-sm font-medium text-muted-foreground">Categories Used</p>
                            <p className="mt-2 text-2xl font-bold tracking-tight">{yearlyCategories.length}</p>
                        </div>
                        <div className="stat-card">
                            <p className="text-sm font-medium text-muted-foreground">Total Transactions</p>
                            <p className="mt-2 text-2xl font-bold tracking-tight">{yearlyExpenses.length}</p>
                        </div>
                    </div>

                    {/* Yearly charts */}
                    <div className="mb-8 grid gap-4 lg:grid-cols-2">
                        {/* Monthly trend for the year */}
                        <div className="data-card">
                            <h3 className="mb-5 text-sm font-semibold">Monthly Trend ({selectedYear})</h3>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={monthlySeries} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                                    <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} tick={{ fill: "var(--color-muted-foreground)" }} />
                                    <YAxis tickLine={false} axisLine={false} fontSize={11} domain={[0, yAxisMax]} tickFormatter={formatAxisValue} tick={{ fill: "var(--color-muted-foreground)" }} />
                                    <Tooltip
                                        formatter={(value: number) => [formatCurrency(value), "Spent"]}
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

                        {/* Yearly category pie */}
                        <div className="data-card">
                            <h3 className="mb-5 text-sm font-semibold">Category Breakdown ({selectedYear})</h3>
                            {yearlyPieData.length > 0 ? (
                                <div className="flex flex-col items-center">
                                    <ResponsiveContainer width="100%" height={240}>
                                        <PieChart>
                                            <Pie
                                                data={yearlyPieData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={95}
                                                paddingAngle={3}
                                                dataKey="value"
                                                strokeWidth={0}
                                            >
                                                {yearlyPieData.map((_, i) => (
                                                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                formatter={(value: number) => [formatCurrency(value), "Spent"]}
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
                                            <Legend
                                                verticalAlign="bottom"
                                                formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="empty-state h-70">
                                    <div className="icon-box bg-muted text-muted-foreground">
                                        <BarChart3 className="size-5" />
                                    </div>
                                    <p className="text-sm text-muted-foreground">No yearly data available</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Yearly category table */}
                    <div className="table-container">
                        <div className="flex items-center gap-2.5 border-b border-border/40 px-5 py-4">
                            <div className="icon-box bg-muted text-muted-foreground">
                                <FileText className="size-4.5" />
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold">Category Details</h3>
                                <p className="text-xs text-muted-foreground">{selectedYear}</p>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-125">
                                <thead>
                                    <tr className="border-b border-border/40 bg-muted/20">
                                        <th className="table-header-cell">Category</th>
                                        <th className="table-header-cell text-right">Amount</th>
                                        <th className="table-header-cell text-right">Share</th>
                                        <th className="table-header-cell text-right">Transactions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {yearlyCategories.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="px-5 py-14 text-center text-sm text-muted-foreground">
                                                No data available
                                            </td>
                                        </tr>
                                    ) : (
                                        yearlyCategories.map((cat) => {
                                            const catCfg = getCategoryConfig(cat.category);
                                            const CatIcon = catCfg.icon;
                                            return (
                                                <tr key={cat.category} className="table-row">
                                                    <td className="table-cell">
                                                        <div className="flex items-center gap-2.5">
                                                            <div className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${catCfg.bg}`}>
                                                                <CatIcon className={`size-3.5 ${catCfg.color}`} />
                                                            </div>
                                                            <span className="text-sm font-medium">{cat.category}</span>
                                                        </div>
                                                    </td>
                                                    <td className="table-cell text-right text-sm font-semibold">
                                                        {formatCurrency(cat.amount)}
                                                    </td>
                                                    <td className="table-cell text-right">
                                                        <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                                                            {cat.percentage.toFixed(1)}%
                                                        </span>
                                                    </td>
                                                    <td className="table-cell text-right text-sm text-muted-foreground">
                                                        {cat.count}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
