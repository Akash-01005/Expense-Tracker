import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { ChartPie } from "lucide-react";
import type { CategoryExpenseStats } from "@/types/expense";

const TOOLTIP_THEME = {
    light: { bg: "#ffffff", fg: "#1a1a2e", border: "#e2e8f0" },
    dark: { bg: "#1e2235", fg: "#f0f0f0", border: "#2e3348" },
};

function isDark() {
    return document.documentElement.classList.contains("dark");
}

interface CategoryPieChartProps {
    data: CategoryExpenseStats[];
}

const COLORS = ["#16a34a", "#0ea5e9", "#22c55e", "#f59e0b", "#14b8a6", "#f97316", "#06b6d4", "#84cc16"];

export default function CategoryPieChart({ data }: CategoryPieChartProps) {
    const chartData = (data ?? []).map((item) => ({
        name: item.category,
        value: Number(item.totalAmount) || 0,
        percentage: Number(item.percentage) || 0,
    }));

    const total = chartData.reduce((sum, item) => sum + item.value, 0);

    if (chartData.length === 0 || total <= 0) {
        return (
            <Card className="rounded-2xl border-white/50 bg-white/70">
                <CardHeader>
                    <CardTitle>Expenses by Category</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex h-75 flex-col items-center justify-center gap-3 text-center">
                        <span className="flex size-12 items-center justify-center rounded-xl bg-muted/70 text-muted-foreground">
                            <ChartPie className="size-5" />
                        </span>
                        <p className="text-sm font-medium text-foreground">No category spend to chart yet</p>
                        <p className="text-xs text-muted-foreground">Add at least one expense in this month to see category distribution.</p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="rounded-2xl border-white/50 bg-white/70">
            <CardHeader>
                <CardTitle>Expenses by Category</CardTitle>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            outerRadius={94}
                            innerRadius={52}
                            paddingAngle={2}
                            stroke="rgba(255,255,255,0.75)"
                            strokeWidth={2}
                            dataKey="value"
                        >
                            {chartData.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            content={({ active, payload }) => {
                                if (!active || !payload?.length) return null;
                                const { name, value } = payload[0];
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
                                        <p style={{ fontWeight: 500 }}>{name}</p>
                                        <p>Spent: ₹{(value as number)?.toLocaleString("en-IN")}</p>
                                    </div>
                                );
                            }}
                            wrapperStyle={{ outline: "none" }}
                        />
                        <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}
