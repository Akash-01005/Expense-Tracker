import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { BudgetWithSpending } from "@/types/budget";
import { Progress } from "@/components/ui/progress";

interface BudgetProgressListProps {
    budgets: BudgetWithSpending[];
}

export default function BudgetProgressList({ budgets }: BudgetProgressListProps) {
    if (!budgets || budgets.length === 0) {
        return (
            <Card className="rounded-2xl border-white/50 bg-white/70">
                <CardHeader>
                    <CardTitle>Budget Progress</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="py-10 text-center text-sm text-muted-foreground">No budgets set for this month.</div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="rounded-2xl border-white/50 bg-white/70">
            <CardHeader>
                <CardTitle>Budget Progress</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {budgets.map((budget) => (
                    <div key={budget._id} className="rounded-xl border border-white/55 bg-white/70 p-3">
                        <div className="mb-2 flex items-center justify-between text-sm">
                            <span className="font-semibold">{budget.category}</span>
                            <span className="text-muted-foreground">
                                ₹{budget.spent.toLocaleString("en-IN")} / ₹{budget.amount.toLocaleString("en-IN")}
                            </span>
                        </div>
                        <Progress value={budget.percentage} className="h-3" />
                        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                            <span>{budget.percentage.toFixed(1)}% used</span>
                            <span className={budget.remaining < 0 ? "font-semibold text-destructive" : ""}>
                                {budget.remaining < 0 ? "Over by " : "Remaining "}
                                ₹{Math.abs(budget.remaining).toLocaleString("en-IN")}
                            </span>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}
