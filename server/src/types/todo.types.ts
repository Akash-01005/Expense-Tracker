import { ExpenseCategory } from "./expense.types.js";

export interface CreateTodoBody {
    title: string;
    amount: number;
    date: string;
    category: ExpenseCategory | string;
    notes?: string;
}

export interface UpdateTodoBody {
    title?: string;
    amount?: number;
    date?: string;
    category?: ExpenseCategory | string;
    notes?: string;
}

export interface TodoFilters {
    month?: number;
    year?: number;
    completed?: string;
    search?: string;
}
