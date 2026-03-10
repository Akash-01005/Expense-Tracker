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
import { budgetService } from "@/services/budget.service";
import { ExpenseCategory } from "@/types/expense";
import type { Budget } from "@/types/budget";

const budgetSchema = z.object({
    category: z.string().min(1, "Category is required"),
    amount: z.string().min(1, "Amount is required").transform((val) => {
        const num = parseFloat(val);
        if (isNaN(num) || num <= 0) throw new z.ZodError([{ code: "custom", message: "Amount must be greater than 0", path: ["amount"] }]);
        return num;
    }),
    month: z.string().min(1, "Month is required").transform((val) => {
        const num = parseInt(val);
        if (isNaN(num) || num < 1 || num > 12) throw new z.ZodError([{ code: "custom", message: "Invalid month", path: ["month"] }]);
        return num;
    }),
    year: z.string().min(1, "Year is required").transform((val) => {
        const num = parseInt(val);
        if (isNaN(num) || num < 2000 || num > 2100) throw new z.ZodError([{ code: "custom", message: "Invalid year", path: ["year"] }]);
        return num;
    }),
});

interface BudgetFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    budget?: Budget;
    defaultMonth?: number;
    defaultYear?: number;
}

export default function BudgetFormDialog({ open, onOpenChange, budget, defaultMonth, defaultYear }: BudgetFormDialogProps) {
    const queryClient = useQueryClient();
    const [error, setError] = useState<string | null>(null);

    const currentDate = new Date();
    const form = useForm({
        resolver: zodResolver(budgetSchema),
        defaultValues: {
            category: budget?.category || "",
            amount: budget?.amount ? budget.amount.toString() : "",
            month: budget?.month ? budget.month.toString() : defaultMonth ? defaultMonth.toString() : (currentDate.getMonth() + 1).toString(),
            year: budget?.year ? budget.year.toString() : defaultYear ? defaultYear.toString() : currentDate.getFullYear().toString(),
        },
    });

    const createMutation = useMutation({
        mutationFn: budgetService.createBudget,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["budgets"] });
            queryClient.invalidateQueries({ queryKey: ["budget-summary"] });
            queryClient.invalidateQueries({ queryKey: ["budgets-spending"] });
            onOpenChange(false);
            form.reset();
        },
        onError: (err: any) => {
            setError(err.response?.data?.message || "Failed to create budget");
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: any }) => budgetService.updateBudget(id, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["budgets"] });
            queryClient.invalidateQueries({ queryKey: ["budget-summary"] });
            queryClient.invalidateQueries({ queryKey: ["budgets-spending"] });
            onOpenChange(false);
        },
        onError: (err: any) => {
            setError(err.response?.data?.message || "Failed to update budget");
        },
    });

    const onSubmit = (values: any) => {
        setError(null);
        if (budget) {
            updateMutation.mutate({ id: budget._id, payload: values });
        } else {
            createMutation.mutate(values);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-140">
                <DialogHeader>
                    <DialogTitle>{budget ? "Edit Budget" : "Add New Budget"}</DialogTitle>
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
                                name="category"
                                render={({ field }) => (
                                    <FormItem className="sm:col-span-2">
                                        <FormLabel>Category</FormLabel>
                                        <FormControl>
                                            <select {...field} disabled={!!budget} className="fancy-select disabled:opacity-50">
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
                                name="amount"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Amount (₹)</FormLabel>
                                        <FormControl>
                                            <Input type="number" step="1" placeholder="0" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                // @ts-expect-error - Zod transform types vs RHF generics
                                control={form.control}
                                name="month"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Month</FormLabel>
                                        <FormControl>
                                            <select {...field} className="fancy-select">
                                                {Array.from({ length: 12 }, (_, i) => (
                                                    <option key={i + 1} value={i + 1}>
                                                        {new Date(2000, i).toLocaleString("en", { month: "long" })}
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
                                name="year"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Year</FormLabel>
                                        <FormControl>
                                            <Input type="number" {...field} />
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
                                {createMutation.isPending || updateMutation.isPending ? "Saving..." : budget ? "Update" : "Create"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
