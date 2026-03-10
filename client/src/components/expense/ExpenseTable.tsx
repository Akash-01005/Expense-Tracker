import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { expenseService } from "@/services/expense.service";
import ExpenseFormDialog from "./ExpenseFormDialog";
import type { Expense } from "@/types/expense";

interface ExpenseTableProps {
    expenses: Expense[];
}

const REFRESH_KEYS = [
    ["expenses"],
    ["dashboard-stats"],
    ["category-expenses"],
    ["monthly-expenses"],
    ["budget-summary"],
    ["budgets-spending"],
] as const;

export default function ExpenseTable({ expenses }: ExpenseTableProps) {
    const queryClient = useQueryClient();
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

    const deleteMutation = useMutation({
        mutationFn: expenseService.deleteExpense,
        onSuccess: async () => {
            await Promise.all(
                REFRESH_KEYS.map((queryKey) => queryClient.invalidateQueries({ queryKey: [...queryKey] }))
            );
        },
    });

    const handleDelete = (id: string) => {
        if (confirm("Are you sure you want to delete this expense?")) {
            deleteMutation.mutate(id);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    };

    if (expenses.length === 0) {
        return (
            <div className="rounded-2xl border border-white/50 bg-white/70 py-14 text-center text-muted-foreground">
                <p>No expenses found. Add your first one to get started.</p>
            </div>
        );
    }

    return (
        <>
            <div className="overflow-hidden rounded-2xl border border-white/50 bg-white/70">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-180">
                        <thead>
                            <tr className="border-b border-white/50 bg-white/70">
                                <th className="p-3 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground">Date</th>
                                <th className="p-3 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground">Item</th>
                                <th className="p-3 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground">Category</th>
                                <th className="p-3 text-right text-xs font-semibold uppercase tracking-widest text-muted-foreground">Amount</th>
                                <th className="p-3 text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {expenses.map((expense) => (
                                <tr key={expense._id} className="border-b border-white/45 transition-colors last:border-b-0 hover:bg-primary/5">
                                    <td className="p-3 text-sm">{formatDate(expense.date)}</td>
                                    <td className="p-3">
                                        <div className="font-semibold">{expense.item}</div>
                                        {expense.notes && <div className="text-xs text-muted-foreground">{expense.notes}</div>}
                                    </td>
                                    <td className="p-3 text-sm">
                                        <span className="rounded-full bg-muted/80 px-3 py-1 text-xs font-medium">{expense.category}</span>
                                    </td>
                                    <td className="p-3 text-right text-sm font-semibold">₹{expense.amount.toLocaleString("en-IN")}</td>
                                    <td className="p-3">
                                        <div className="flex items-center justify-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="icon-sm"
                                                onClick={() => setEditingExpense(expense)}
                                                className="size-8"
                                            >
                                                <Pencil className="size-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon-sm"
                                                onClick={() => handleDelete(expense._id)}
                                                disabled={deleteMutation.isPending}
                                                className="size-8 border-destructive/35 text-destructive hover:bg-destructive/10"
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {editingExpense && (
                <ExpenseFormDialog
                    open={!!editingExpense}
                    onOpenChange={(open) => !open && setEditingExpense(null)}
                    expense={editingExpense}
                />
            )}
        </>
    );
}
