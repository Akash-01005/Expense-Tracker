import mongoose from "mongoose";
import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { BudgetModel } from "../models/budget.model.js";
import { ExpenseModel } from "../models/expense.model.js";
import { sendSuccess, sendError } from "../lib/response.js";
import { HTTP_STATUS } from "../constants/http.js";
import type { CreateBudgetBody, UpdateBudgetBody, BudgetWithSpending } from "../types/budget.types.js";

const createBudget = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const { category, amount, month, year } = req.body as CreateBudgetBody;

    if (!category || !amount || !month || !year) {
        sendError(res, "Category, amount, month, and year are required", HTTP_STATUS.BAD_REQUEST);
        return;
    }

    const existing = await BudgetModel.findOne({ userId, category, month, year });
    if (existing) {
        sendError(res, "Budget for this category and period already exists", HTTP_STATUS.CONFLICT);
        return;
    }

    const budget = await BudgetModel.create({
        userId,
        category,
        amount,
        month,
        year,
    });

    sendSuccess(res, "Budget created successfully", { budget }, HTTP_STATUS.CREATED);
};

const getBudgets = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const { month, year, category } = req.query;

    const query: any = { userId };

    if (month) query.month = Number(month);
    if (year) query.year = Number(year);
    if (category) query.category = category;

    const budgets = await BudgetModel.find(query).sort({ createdAt: -1 });

    sendSuccess(res, "Budgets fetched successfully", { budgets, count: budgets.length });
};

const getBudgetsWithSpending = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const userObjectId = new mongoose.Types.ObjectId(userId);
    const { month, year } = req.query;
    const currentMonth = month ? Number(month) : new Date().getMonth() + 1;
    const currentYear = year ? Number(year) : new Date().getFullYear();

    const budgets = await BudgetModel.find({ userId, month: currentMonth, year: currentYear });

    const startOfMonth = new Date(Date.UTC(currentYear, currentMonth - 1, 1, 0, 0, 0, 0));
    const endOfMonth = new Date(Date.UTC(currentYear, currentMonth, 0, 23, 59, 59, 999));

    const spendingByCategory = await ExpenseModel.aggregate([
        {
            $match: {
                userId: userObjectId,
                date: { $gte: startOfMonth, $lte: endOfMonth },
            },
        },
        {
            $group: {
                _id: "$category",
                totalSpent: { $sum: "$amount" },
            },
        },
    ]);

    const spendingMap = new Map(
        spendingByCategory.map((item) => [item._id, item.totalSpent])
    );

    const budgetsWithSpending: BudgetWithSpending[] = budgets.map((budget) => {
        const spent = spendingMap.get(budget.category) || 0;
        const remaining = budget.amount - spent;
        const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

        return {
            _id: budget._id.toString(),
            userId: budget.userId.toString(),
            category: budget.category,
            amount: budget.amount,
            month: budget.month,
            year: budget.year,
            spent,
            remaining,
            percentage: Math.round(percentage * 100) / 100,
            createdAt: budget.createdAt,
            updatedAt: budget.updatedAt,
        };
    });

    sendSuccess(res, "Budgets with spending fetched successfully", {
        budgets: budgetsWithSpending,
        month: currentMonth,
        year: currentYear,
    });
};

const getBudgetById = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const budget = await BudgetModel.findOne({ _id: id, userId });

    if (!budget) {
        sendError(res, "Budget not found", HTTP_STATUS.NOT_FOUND);
        return;
    }

    sendSuccess(res, "Budget fetched successfully", { budget });
};

const updateBudget = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const updates = req.body as UpdateBudgetBody;

    const budget = await BudgetModel.findOneAndUpdate(
        { _id: id, userId },
        { $set: updates },
        { returnDocument: "after", runValidators: true }
    );

    if (!budget) {
        sendError(res, "Budget not found", HTTP_STATUS.NOT_FOUND);
        return;
    }

    sendSuccess(res, "Budget updated successfully", { budget });
};

const deleteBudget = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const budget = await BudgetModel.findOneAndDelete({ _id: id, userId });

    if (!budget) {
        sendError(res, "Budget not found", HTTP_STATUS.NOT_FOUND);
        return;
    }

    sendSuccess(res, "Budget deleted successfully", { budget });
};

const getBudgetSummary = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const userObjectId = new mongoose.Types.ObjectId(userId);
    const { month, year } = req.query;
    const currentMonth = month ? Number(month) : new Date().getMonth() + 1;
    const currentYear = year ? Number(year) : new Date().getFullYear();

    const budgets = await BudgetModel.find({ userId, month: currentMonth, year: currentYear });

    const startOfMonth = new Date(Date.UTC(currentYear, currentMonth - 1, 1, 0, 0, 0, 0));
    const endOfMonth = new Date(Date.UTC(currentYear, currentMonth, 0, 23, 59, 59, 999));

    const totalSpendingResult = await ExpenseModel.aggregate([
        {
            $match: {
                userId: userObjectId,
                date: { $gte: startOfMonth, $lte: endOfMonth },
            },
        },
        {
            $group: {
                _id: null,
                totalSpent: { $sum: "$amount" },
            },
        },
    ]);

    const totalSpent = totalSpendingResult[0]?.totalSpent || 0;
    const totalBudget = budgets.reduce((sum, budget) => sum + budget.amount, 0);
    const totalRemaining = totalBudget - totalSpent;
    const overallPercentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

    sendSuccess(res, "Budget summary fetched successfully", {
        summary: {
            totalBudget,
            totalSpent,
            totalRemaining,
            overallPercentage: Math.round(overallPercentage * 100) / 100,
            budgetCount: budgets.length,
            month: currentMonth,
            year: currentYear,
        },
    });
};

export {
    createBudget,
    getBudgets,
    getBudgetsWithSpending,
    getBudgetById,
    updateBudget,
    deleteBudget,
    getBudgetSummary,
};


