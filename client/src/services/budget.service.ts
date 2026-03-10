import { axiosInstance } from "@/lib/axiosInstance";
import type {
    Budget,
    CreateBudgetPayload,
    UpdateBudgetPayload,
    BudgetWithSpending,
    BudgetSummary,
} from "@/types/budget";

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

const createBudget = async (payload: CreateBudgetPayload): Promise<Budget> => {
    const { data } = await axiosInstance.post<ApiResponse<{ budget: Budget }>>("/budgets", payload);
    return data.data.budget;
};

const getBudgets = async (month?: number, year?: number, category?: string): Promise<{ budgets: Budget[]; count: number }> => {
    const { data } = await axiosInstance.get<ApiResponse<{ budgets: Budget[]; count: number }>>("/budgets", {
        params: { month, year, category },
    });
    return data.data;
};

const getBudgetById = async (id: string): Promise<Budget> => {
    const { data} = await axiosInstance.get<ApiResponse<{ budget: Budget }>>(`/budgets/${id}`);
    return data.data.budget;
};

const updateBudget = async (id: string, payload: UpdateBudgetPayload): Promise<Budget> => {
    const { data } = await axiosInstance.put<ApiResponse<{ budget: Budget }>>(`/budgets/${id}`, payload);
    return data.data.budget;
};

const deleteBudget = async (id: string): Promise<Budget> => {
    const { data } = await axiosInstance.delete<ApiResponse<{ budget: Budget }>>(`/budgets/${id}`);
    return data.data.budget;
};

const getBudgetsWithSpending = async (
    month?: number,
    year?: number
): Promise<{ budgets: BudgetWithSpending[]; month: number; year: number }> => {
    const { data } = await axiosInstance.get<ApiResponse<{ budgets: BudgetWithSpending[]; month: number; year: number }>>(
        "/budgets/analytics/spending",
        { params: { month, year } }
    );
    return data.data;
};

const getBudgetSummary = async (month?: number, year?: number): Promise<BudgetSummary> => {
    const { data } = await axiosInstance.get<ApiResponse<{ summary: BudgetSummary }>>("/budgets/analytics/summary", {
        params: { month, year },
    });
    return data.data.summary;
};

export const budgetService = {
    createBudget,
    getBudgets,
    getBudgetById,
    updateBudget,
    deleteBudget,
    getBudgetsWithSpending,
    getBudgetSummary,
};
