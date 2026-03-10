import type { ExpenseCategory } from "./expense.types.js";

export interface CreateBudgetBody {
    category: ExpenseCategory | string;
    amount: number;
    month: number;
    year: number;
}

export interface UpdateBudgetBody {
    amount?: number;
    month?: number;
    year?: number;
}

export interface BudgetWithSpending {
    _id: string;
    userId: string;
    category: string;
    amount: number;
    month: number;
    year: number;
    spent: number;
    remaining: number;
    percentage: number;
    createdAt: Date;
    updatedAt: Date;
}
