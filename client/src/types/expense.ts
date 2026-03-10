export const ExpenseCategory = {
    CASH_WITHDRAWAL: "Cash Withdrawal",
    CHARGES: "Charges",
    CLOTHING: "Clothing",
    COMMUTE: "Commute",
    COURIER: "Courier",
    EDUCATION: "Education",
    ENTERTAINMENT: "Entertainment",
    FITNESS: "Fitness",
    FOOD: "Food",
    FURNISHING: "Furnishing",
    GADGETS: "Gadgets",
    GIFT: "Gift",
    GOLD: "Gold",
    GROOMING: "Grooming",
    GROCERY: "Grocery",
    HOUSE_RENT: "House Rent",
    HOUSEHOLD: "Household",
    INSURANCE: "Insurance",
    INTERNET: "Internet",
    INVESTMENTS: "Investments",
    MEDICAL: "Medical",
    MISC: "Misc",
    SHOPPING: "Shopping",
    TOILETRIES_HOUSEHOLD: "Toiletries & Household",
    TOUR: "Tour",
    TRAVEL: "Travel",
    UNEXPECTED: "Unexpected",
    UTILITY_BILLS: "Utility Bills",
    XEROX: "Xerox",
} as const;

export type ExpenseCategoryKey = keyof typeof ExpenseCategory;
export type ExpenseCategoryValue = typeof ExpenseCategory[ExpenseCategoryKey];

export interface Expense {
    _id: string;
    userId: string;
    item: string;
    amount: number;
    date: string;
    category: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateExpensePayload {
    item: string;
    amount: number;
    date: string;
    category: string;
    notes?: string;
}

export interface UpdateExpensePayload {
    item?: string;
    amount?: number;
    date?: string;
    category?: string;
    notes?: string;
}

export interface ExpenseFilters {
    category?: string;
    startDate?: string;
    endDate?: string;
    month?: number;
    year?: number;
    minAmount?: number;
    maxAmount?: number;
    search?: string;
}

export interface CategoryExpenseStats {
    category: string;
    totalAmount: number;
    percentage: number;
    count: number;
}

export interface MonthlyExpenseStats {
    month: number;
    year: number;
    monthName: string;
    totalExpense: number;
    expenseCount: number;
}

export interface DashboardStats {
    totalExpense: number;
    expenseCount: number;
    categoryBreakdown: CategoryExpenseStats[];
    recentExpenses: Expense[];
    month: number;
    year: number;
}
