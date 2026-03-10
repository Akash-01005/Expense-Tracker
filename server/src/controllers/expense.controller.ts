import mongoose from "mongoose";
import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { ExpenseModel } from "../models/expense.model.js";
import { sendSuccess, sendError } from "../lib/response.js";
import { HTTP_STATUS } from "../constants/http.js";
import type {
    CreateExpenseBody,
    UpdateExpenseBody,
    ExpenseFilters,
    MonthlyExpenseStats,
    CategoryExpenseStats,
} from "../types/expense.types.js";

const createExpense = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const { item, amount, date, category, notes } = req.body as CreateExpenseBody;

    if (!item || !amount || !date || !category) {
        sendError(res, "Item, amount, date, and category are required", HTTP_STATUS.BAD_REQUEST);
        return;
    }

    const expense = await ExpenseModel.create({
        userId,
        item,
        amount,
        date: new Date(date),
        category,
        notes,
    });

    sendSuccess(res, "Expense created successfully", { expense }, HTTP_STATUS.CREATED);
};

const getExpenses = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const {
        category,
        startDate,
        endDate,
        month,
        year,
        minAmount,
        maxAmount,
        search,
    } = req.query as unknown as ExpenseFilters;

    const query: any = { userId };

    if (category) {
        query.category = category;
    }

    if (search) {
        query.item = { $regex: search, $options: "i" };
    }

    if (minAmount !== undefined || maxAmount !== undefined) {
        query.amount = {};
        if (minAmount !== undefined) query.amount.$gte = Number(minAmount);
        if (maxAmount !== undefined) query.amount.$lte = Number(maxAmount);
    }

    if (startDate || endDate || month !== undefined || year !== undefined) {
        query.date = {};

        if (month !== undefined && year !== undefined) {
            const startOfMonth = new Date(Date.UTC(Number(year), Number(month) - 1, 1, 0, 0, 0, 0));
            const endOfMonth = new Date(Date.UTC(Number(year), Number(month), 0, 23, 59, 59, 999));
            query.date.$gte = startOfMonth;
            query.date.$lte = endOfMonth;
        } else if (year !== undefined && month === undefined) {
            const startOfYear = new Date(Date.UTC(Number(year), 0, 1, 0, 0, 0, 0));
            const endOfYear = new Date(Date.UTC(Number(year), 11, 31, 23, 59, 59, 999));
            query.date.$gte = startOfYear;
            query.date.$lte = endOfYear;
        } else {
            if (startDate) query.date.$gte = new Date(startDate as string);
            if (endDate) query.date.$lte = new Date(endDate as string);
        }

        if (Object.keys(query.date).length === 0) {
            delete query.date;
        }
    }

    const expenses = await ExpenseModel.find(query).sort({ date: -1 });

    sendSuccess(res, "Expenses fetched successfully", { expenses, count: expenses.length });
};

const getExpenseById = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const expense = await ExpenseModel.findOne({ _id: id, userId });

    if (!expense) {
        sendError(res, "Expense not found", HTTP_STATUS.NOT_FOUND);
        return;
    }

    sendSuccess(res, "Expense fetched successfully", { expense });
};

const updateExpense = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const updates = req.body as UpdateExpenseBody;

    if (updates.date) {
        updates.date = new Date(updates.date).toISOString();
    }

    const expense = await ExpenseModel.findOneAndUpdate(
        { _id: id, userId },
        { $set: updates },
        { returnDocument: "after", runValidators: true }
    );

    if (!expense) {
        sendError(res, "Expense not found", HTTP_STATUS.NOT_FOUND);
        return;
    }

    sendSuccess(res, "Expense updated successfully", { expense });
};

const deleteExpense = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const expense = await ExpenseModel.findOneAndDelete({ _id: id, userId });

    if (!expense) {
        sendError(res, "Expense not found", HTTP_STATUS.NOT_FOUND);
        return;
    }

    sendSuccess(res, "Expense deleted successfully", { expense });
};

const getDashboardStats = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const userObjectId = new mongoose.Types.ObjectId(userId);
    const { month, year } = req.query;
    const currentMonth = month ? Number(month) : new Date().getMonth() + 1;
    const currentYear = year ? Number(year) : new Date().getFullYear();

    const startOfMonth = new Date(Date.UTC(currentYear, currentMonth - 1, 1, 0, 0, 0, 0));
    const endOfMonth = new Date(Date.UTC(currentYear, currentMonth, 0, 23, 59, 59, 999));

    const totalResult = await ExpenseModel.aggregate([
        {
            $match: {
                userId: userObjectId,
                date: { $gte: startOfMonth, $lte: endOfMonth },
            },
        },
        {
            $group: {
                _id: null,
                totalExpense: { $sum: "$amount" },
                expenseCount: { $sum: 1 },
            },
        },
    ]);

    const { totalExpense = 0, expenseCount = 0 } = totalResult[0] || {};

    const categoryBreakdown = await ExpenseModel.aggregate([
        {
            $match: {
                userId: userObjectId,
                date: { $gte: startOfMonth, $lte: endOfMonth },
            },
        },
        {
            $group: {
                _id: "$category",
                totalAmount: { $sum: "$amount" },
                count: { $sum: 1 },
            },
        },
        {
            $project: {
                _id: 0,
                category: "$_id",
                totalAmount: 1,
                count: 1,
                percentage: {
                    $cond: [
                        { $eq: [totalExpense, 0] },
                        0,
                        { $multiply: [{ $divide: ["$totalAmount", totalExpense] }, 100] },
                    ],
                },
            },
        },
        { $sort: { totalAmount: -1 } },
    ]);

    const recentExpenses = await ExpenseModel.find({
        userId: userObjectId,
        date: { $gte: startOfMonth, $lte: endOfMonth },
    })
        .sort({ date: -1 })
        .limit(10);

    sendSuccess(res, "Dashboard stats fetched successfully", {
        stats: {
            totalExpense,
            expenseCount,
            categoryBreakdown: categoryBreakdown as CategoryExpenseStats[],
            recentExpenses,
            month: currentMonth,
            year: currentYear,
        },
    });
};

const getMonthlyExpenses = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const userObjectId = new mongoose.Types.ObjectId(userId);
    const { year } = req.query;
    const targetYear = year ? Number(year) : new Date().getFullYear();

    const startOfYear = new Date(targetYear, 0, 1);
    const endOfYear = new Date(targetYear, 11, 31, 23, 59, 59, 999);

    const monthlyData = await ExpenseModel.aggregate([
        {
            $match: {
                userId: userObjectId,
                date: { $gte: startOfYear, $lte: endOfYear },
            },
        },
        {
            $group: {
                _id: { $month: "$date" },
                totalExpense: { $sum: "$amount" },
                expenseCount: { $sum: 1 },
            },
        },
        {
            $project: {
                _id: 0,
                month: "$_id",
                year: targetYear,
                totalExpense: 1,
                expenseCount: 1,
            },
        },
        { $sort: { month: 1 } },
    ]);

    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const formattedData: MonthlyExpenseStats[] = monthlyData.map((item) => ({
        month: item.month,
        year: item.year,
        monthName: monthNames[item.month - 1] as string,
        totalExpense: item.totalExpense,
        expenseCount: item.expenseCount,
    }));

    sendSuccess(res, "Monthly expenses fetched successfully", {
        monthlyExpenses: formattedData,
        year: targetYear,
    });
};

const getCategoryExpenses = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const userObjectId = new mongoose.Types.ObjectId(userId);
    const { month, year } = req.query;
    const currentMonth = month ? Number(month) : new Date().getMonth() + 1;
    const currentYear = year ? Number(year) : new Date().getFullYear();

    const startOfMonth = new Date(Date.UTC(currentYear, currentMonth - 1, 1, 0, 0, 0, 0));
    const endOfMonth = new Date(Date.UTC(currentYear, currentMonth, 0, 23, 59, 59, 999));

    const totalResult = await ExpenseModel.aggregate([
        {
            $match: {
                userId: userObjectId,
                date: { $gte: startOfMonth, $lte: endOfMonth },
            },
        },
        {
            $group: {
                _id: null,
                total: { $sum: "$amount" },
            },
        },
    ]);

    const totalExpense = totalResult[0]?.total || 0;

    const categoryData = await ExpenseModel.aggregate([
        {
            $match: {
                userId: userObjectId,
                date: { $gte: startOfMonth, $lte: endOfMonth },
            },
        },
        {
            $group: {
                _id: "$category",
                totalAmount: { $sum: "$amount" },
                count: { $sum: 1 },
            },
        },
        {
            $project: {
                _id: 0,
                category: "$_id",
                totalAmount: 1,
                count: 1,
                percentage: {
                    $cond: [
                        { $eq: [totalExpense, 0] },
                        0,
                        { $multiply: [{ $divide: ["$totalAmount", totalExpense] }, 100] },
                    ],
                },
            },
        },
        { $sort: { totalAmount: -1 } },
    ]);

    sendSuccess(res, "Category expenses fetched successfully", {
        categoryExpenses: categoryData as CategoryExpenseStats[],
        totalExpense,
        month: currentMonth,
        year: currentYear,
    });
};

export {
    createExpense,
    getExpenses,
    getExpenseById,
    updateExpense,
    deleteExpense,
    getDashboardStats,
    getMonthlyExpenses,
    getCategoryExpenses,
};


