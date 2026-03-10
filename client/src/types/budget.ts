export interface Budget {
    _id: string;
    userId: string;
    category: string;
    amount: number;
    month: number;
    year: number;
    createdAt: string;
    updatedAt: string;
}

export interface CreateBudgetPayload {
    category: string;
    amount: number;
    month: number;
    year: number;
}

export interface UpdateBudgetPayload {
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
    createdAt: string;
    updatedAt: string;
}

export interface BudgetSummary {
    totalBudget: number;
    totalSpent: number;
    totalRemaining: number;
    overallPercentage: number;
    budgetCount: number;
    month: number;
    year: number;
}
