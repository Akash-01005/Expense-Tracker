import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    description?: string;
    trend?: {
        value: number;
        label: string;
    };
    tone?: "teal" | "blue" | "amber" | "emerald";
}

const toneMap = {
    teal: "from-primary/20 to-primary/5 text-primary border-primary/20",
    blue: "from-chart-4/20 to-chart-4/5 text-chart-4 border-chart-4/20",
    amber: "from-chart-3/30 to-chart-3/10 text-amber-700 border-chart-3/25",
    emerald: "from-chart-2/20 to-chart-2/5 text-chart-2 border-chart-2/20",
};

export default function StatCard({ title, value, icon: Icon, description, trend, tone = "teal" }: StatCardProps) {
    return (
        <Card className="gap-4 rounded-2xl border-white/50 bg-white/70 py-5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0">
                <CardTitle className="text-sm font-semibold text-muted-foreground">{title}</CardTitle>
                <span className={cn("flex size-10 items-center justify-center rounded-xl border bg-gradient-to-br", toneMap[tone])}>
                    <Icon className="size-4" />
                </span>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold leading-none tracking-tight">{value}</div>
                {description && <p className="mt-2 text-xs text-muted-foreground">{description}</p>}
                {trend && (
                    <p className={cn("mt-2 text-xs font-medium", trend.value >= 0 ? "text-emerald-600" : "text-red-600")}>
                        {trend.value >= 0 ? "+" : ""}
                        {trend.value}% {trend.label}
                    </p>
                )}
            </CardContent>
        </Card>
    );
}
