export enum ExpenseCategory {
    CASH_WITHDRAWAL = "Cash Withdrawal",
    CHARGES = "Charges",
    CLOTHING = "Clothing",
    COMMUTE = "Commute",
    COURIER = "Courier",
    EDUCATION = "Education",
    ENTERTAINMENT = "Entertainment",
    FITNESS = "Fitness",
    FOOD = "Food",
    FURNISHING = "Furnishing",
    GADGETS = "Gadgets",
    GIFT = "Gift",
    GOLD = "Gold",
    GROOMING = "Grooming",
    GROCERY = "Grocery",
    HOUSE_RENT = "House Rent",
    HOUSEHOLD = "Household",
    INSURANCE = "Insurance",
    INTERNET = "Internet",
    INVESTMENTS = "Investments",
    MEDICAL = "Medical",
    MISC = "Misc",
    SHOPPING = "Shopping",
    TOILETRIES_HOUSEHOLD = "Toiletries & Household",
    TOUR = "Tour",
    TRAVEL = "Travel",
    UNEXPECTED = "Unexpected",
    UTILITY_BILLS = "Utility Bills",
    XEROX = "Xerox",
}

export interface CreateExpenseBody {
    item: string;
    amount: number;
    date: string;
    category: ExpenseCategory | string;
    notes?: string;
}

export interface UpdateExpenseBody {
    item?: string;
    amount?: number;
    date?: string;
    category?: ExpenseCategory | string;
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

export interface MonthlyExpenseStats {
    month: number;
    year: number;
    monthName: string;
    totalExpense: number;
    expenseCount: number;
}

export interface CategoryExpenseStats {
    category: string;
    totalAmount: number;
    percentage: number;
    count: number;
}

export interface DashboardStats {
    totalExpense: number;
    expenseCount: number;
    categoryBreakdown: CategoryExpenseStats[];
    recentExpenses: unknown[];
}
