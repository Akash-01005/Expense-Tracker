import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { MonthlyExpenseStats } from "@/types/expense";

const TOOLTIP_THEME = {
    light: { bg: "#ffffff", fg: "#1a1a2e", border: "#e2e8f0" },
    dark: { bg: "#1e2235", fg: "#f0f0f0", border: "#2e3348" },
};

function isDark() {
    return document.documentElement.classList.contains("dark");
}

interface MonthlyBarChartProps {
    data: MonthlyExpenseStats[];
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const formatAxisValue = (value: number): string => {
    if (value >= 1000) {
        const compact = value / 1000;
        return `${Number.isInteger(compact) ? compact : compact.toFixed(1)}k`;
    }
    return `${Math.round(value)}`;
};

export default function MonthlyBarChart({ data }: MonthlyBarChartProps) {
    const targetYear = data?.[0]?.year ?? new Date().getFullYear();

    const chartData = MONTHS.map((month, index) => {
        const monthNumber = index + 1;
        const source = data?.find((item) => item.month === monthNumber);
        return {
            month,
            expense: source?.totalExpense ?? 0,
        };
    });

    const maxExpense = Math.max(...chartData.map((item) => item.expense), 0);
    const yAxisUpperBound = maxExpense > 0 ? Math.ceil((maxExpense * 1.2) / 10) * 10 : 100;
    const hasAnyExpense = maxExpense > 0;

    return (
        <Card className="rounded-2xl border-white/50 bg-white/70">
            <CardHeader>
                <CardTitle>Monthly Expenses - {targetYear}</CardTitle>
            </CardHeader>
            <CardContent className="relative">
                <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={chartData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="4 4" stroke="rgba(30,41,59,0.16)" vertical={false} />
                        <XAxis dataKey="month" axisLine={false} tickLine={false} />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            domain={[0, yAxisUpperBound]}
                            tickCount={5}
                            allowDecimals={false}
                            tickFormatter={formatAxisValue}
                        />
                        <Tooltip
                            content={({ active, payload, label }) => {
                                if (!active || !payload?.length) return null;
                                const value = payload[0].value as number;
                                const c = isDark() ? TOOLTIP_THEME.dark : TOOLTIP_THEME.light;
                                return (
                                    <div style={{
                                        borderRadius: 10,
                                        border: `1px solid ${c.border}`,
                                        backgroundColor: c.bg,
                                        color: c.fg,
                                        padding: "8px 12px",
                                        fontSize: 14,
                                        boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                                    }}>
                                        <p style={{ fontWeight: 500 }}>{label}</p>
                                        <p>Spent: ₹{value.toLocaleString("en-IN")}</p>
                                    </div>
                                );
                            }}
                            cursor={{ fill: "rgba(14,165,233,0.1)" }}
                            wrapperStyle={{ outline: "none" }}
                        />
                        <Bar dataKey="expense" fill="url(#expenseGradient)" radius={[10, 10, 0, 0]} maxBarSize={42} />
                        <defs>
                            <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#0ea5e9" />
                                <stop offset="100%" stopColor="#14b8a6" />
                            </linearGradient>
                        </defs>
                    </BarChart>
                </ResponsiveContainer>

                {!hasAnyExpense && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center pt-12">
                        <span className="rounded-lg bg-white/80 px-3 py-1 text-xs text-muted-foreground">
                            No monthly expenses yet. Add entries to draw the trend.
                        </span>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
