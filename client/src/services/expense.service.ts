import { axiosInstance } from "@/lib/axiosInstance";
import type {
    Expense,
    CreateExpensePayload,
    UpdateExpensePayload,
    ExpenseFilters,
    DashboardStats,
    MonthlyExpenseStats,
    CategoryExpenseStats,
} from "@/types/expense";

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

const createExpense = async (payload: CreateExpensePayload): Promise<Expense> => {
    const { data } = await axiosInstance.post<ApiResponse<{ expense: Expense }>>("/expenses", payload);
    return data.data.expense;
};

const getExpenses = async (filters?: ExpenseFilters): Promise<{ expenses: Expense[]; count: number }> => {
    const { data } = await axiosInstance.get<ApiResponse<{ expenses: Expense[]; count: number }>>("/expenses", {
        params: filters,
    });
    return data.data;
};

const getExpenseById = async (id: string): Promise<Expense> => {
    const { data } = await axiosInstance.get<ApiResponse<{ expense: Expense }>>(`/expenses/${id}`);
    return data.data.expense;
};

const updateExpense = async (id: string, payload: UpdateExpensePayload): Promise<Expense> => {
    const { data } = await axiosInstance.put<ApiResponse<{ expense: Expense }>>(`/expenses/${id}`, payload);
    return data.data.expense;
};

const deleteExpense = async (id: string): Promise<Expense> => {
    const { data } = await axiosInstance.delete<ApiResponse<{ expense: Expense }>>(`/expenses/${id}`);
    return data.data.expense;
};

const getDashboardStats = async (month?: number, year?: number): Promise<DashboardStats> => {
    const { data } = await axiosInstance.get<ApiResponse<{ stats: DashboardStats }>>("/expenses/analytics/dashboard", {
        params: { month, year },
    });
    return data.data.stats;
};

const getMonthlyExpenses = async (year?: number): Promise<{ monthlyExpenses: MonthlyExpenseStats[]; year: number }> => {
    const { data } = await axiosInstance.get<ApiResponse<{ monthlyExpenses: MonthlyExpenseStats[]; year: number }>>(
        "/expenses/analytics/monthly",
        { params: { year } }
    );
    return data.data;
};

const getCategoryExpenses = async (
    month?: number,
    year?: number
): Promise<{ categoryExpenses: CategoryExpenseStats[]; totalExpense: number; month: number; year: number }> => {
    const { data } = await axiosInstance.get<
        ApiResponse<{ categoryExpenses: CategoryExpenseStats[]; totalExpense: number; month: number; year: number }>
    >("/expenses/analytics/categories", { params: { month, year } });
    return data.data;
};

export const expenseService = {
    createExpense,
    getExpenses,
    getExpenseById,
    updateExpense,
    deleteExpense,
    getDashboardStats,
    getMonthlyExpenses,
    getCategoryExpenses,
};
