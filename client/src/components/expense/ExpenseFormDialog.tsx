import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { expenseService } from "@/services/expense.service";
import { ExpenseCategory } from "@/types/expense";
import type { Expense } from "@/types/expense";

const expenseSchema = z.object({
    item: z.string().min(1, "Item name is required").max(200, "Item name too long"),
    amount: z.string().min(1, "Amount is required").transform((val) => {
        const num = parseFloat(val);
        if (isNaN(num) || num <= 0) throw new z.ZodError([{ code: "custom", message: "Amount must be greater than 0", path: ["amount"] }]);
        return num;
    }),
    date: z.string().min(1, "Date is required"),
    category: z.string().min(1, "Category is required"),
    notes: z.string().max(500, "Notes too long").optional(),
});

interface ExpenseFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    expense?: Expense;
}

const REFRESH_KEYS = [
    ["expenses"],
    ["dashboard-stats"],
    ["category-expenses"],
    ["monthly-expenses"],
    ["budget-summary"],
    ["budgets-spending"],
] as const;

export default function ExpenseFormDialog({ open, onOpenChange, expense }: ExpenseFormDialogProps) {
    const queryClient = useQueryClient();
    const [error, setError] = useState<string | null>(null);

    const form = useForm({
        resolver: zodResolver(expenseSchema),
        defaultValues: {
            item: expense?.item || "",
            amount: expense?.amount ? expense.amount.toString() : "",
            date: expense?.date ? new Date(expense.date).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
            category: expense?.category || "",
            notes: expense?.notes || "",
        },
    });

    const invalidateDashboard = async () => {
        await Promise.all(
            REFRESH_KEYS.map((queryKey) => queryClient.invalidateQueries({ queryKey: [...queryKey] }))
        );
    };

    const createMutation = useMutation({
        mutationFn: expenseService.createExpense,
        onSuccess: async () => {
            await invalidateDashboard();
            onOpenChange(false);
            form.reset();
        },
        onError: (err: any) => {
            setError(err.response?.data?.message || "Failed to create expense");
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: any }) => expenseService.updateExpense(id, payload),
        onSuccess: async () => {
            await invalidateDashboard();
            onOpenChange(false);
        },
        onError: (err: any) => {
            setError(err.response?.data?.message || "Failed to update expense");
        },
    });

    const onSubmit = (values: any) => {
        setError(null);
        if (expense) {
            updateMutation.mutate({ id: expense._id, payload: values });
        } else {
            createMutation.mutate(values);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-140">
                <DialogHeader>
                    <DialogTitle>{expense ? "Edit Expense" : "Add New Expense"}</DialogTitle>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        {error && (
                            <div className="flex items-center justify-between rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                                <span className="inline-flex items-center gap-2">
                                    <AlertCircle className="size-4" />
                                    {error}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setError(null)}
                                    className="rounded-md px-2 py-1 text-xs hover:bg-destructive/15"
                                >
                                    Dismiss
                                </button>
                            </div>
                        )}

                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField
                                // @ts-expect-error - Zod transform types vs RHF generics
                                control={form.control}
                                name="item"
                                render={({ field }) => (
                                    <FormItem className="sm:col-span-2">
                                        <FormLabel>Item</FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g., Grocery Shopping" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                // @ts-expect-error - Zod transform types vs RHF generics
                                control={form.control}
                                name="amount"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Amount (₹)</FormLabel>
                                        <FormControl>
                                            <Input type="number" step="0.01" placeholder="0.00" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                // @ts-expect-error - Zod transform types vs RHF generics
                                control={form.control}
                                name="date"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Date</FormLabel>
                                        <FormControl>
                                            <Input type="date" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                // @ts-expect-error - Zod transform types vs RHF generics
                                control={form.control}
                                name="category"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Category</FormLabel>
                                        <FormControl>
                                            <select {...field} className="fancy-select">
                                                <option value="">Select category</option>
                                                {Object.values(ExpenseCategory).map((cat) => (
                                                    <option key={cat} value={cat}>
                                                        {cat}
                                                    </option>
                                                ))}
                                            </select>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                // @ts-expect-error - Zod transform types vs RHF generics
                                control={form.control}
                                name="notes"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Notes</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Additional details..." {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                                {createMutation.isPending || updateMutation.isPending ? "Saving..." : expense ? "Update" : "Create"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
