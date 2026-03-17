import mongoose from "mongoose";
import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { TodoModel } from "../models/todo.model.js";
import { ExpenseModel } from "../models/expense.model.js";
import { sendSuccess, sendError } from "../lib/response.js";
import { HTTP_STATUS } from "../constants/http.js";
import type { CreateTodoBody, UpdateTodoBody, TodoFilters } from "../types/todo.types.js";

const createTodo = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const { title, amount, date, category, notes } = req.body as CreateTodoBody;

    if (!title || !amount || !date || !category) {
        sendError(res, "Title, amount, date, and category are required", HTTP_STATUS.BAD_REQUEST);
        return;
    }

    const todo = await TodoModel.create({
        userId,
        title,
        amount,
        date: new Date(date),
        category,
        notes,
    });

    sendSuccess(res, "Todo created successfully", { todo }, HTTP_STATUS.CREATED);
};

const getTodos = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const { month, year, completed, search } = req.query as unknown as TodoFilters;

    const query: any = { userId };

    if (completed !== undefined) {
        query.completed = completed === "true";
    }

    if (search) {
        query.title = { $regex: search, $options: "i" };
    }

    if (month !== undefined && year !== undefined) {
        const startOfMonth = new Date(Date.UTC(Number(year), Number(month) - 1, 1, 0, 0, 0, 0));
        const endOfMonth = new Date(Date.UTC(Number(year), Number(month), 0, 23, 59, 59, 999));
        query.date = { $gte: startOfMonth, $lte: endOfMonth };
    }

    const todos = await TodoModel.find(query).sort({ completed: 1, date: -1 }).lean();

    sendSuccess(res, "Todos fetched successfully", { todos, count: todos.length });
};

const getTodoById = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        sendError(res, "Invalid todo ID", HTTP_STATUS.BAD_REQUEST);
        return;
    }

    const todo = await TodoModel.findOne({ _id: id, userId }).lean();
    if (!todo) {
        sendError(res, "Todo not found", HTTP_STATUS.NOT_FOUND);
        return;
    }

    sendSuccess(res, "Todo fetched successfully", { todo });
};

const updateTodo = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        sendError(res, "Invalid todo ID", HTTP_STATUS.BAD_REQUEST);
        return;
    }

    const updates = req.body as UpdateTodoBody;
    const updateData: any = { ...updates };
    if (updates.date) {
        updateData.date = new Date(updates.date);
    }

    const todo = await TodoModel.findOneAndUpdate(
        { _id: id, userId },
        updateData,
        { new: true }
    ).lean();

    if (!todo) {
        sendError(res, "Todo not found", HTTP_STATUS.NOT_FOUND);
        return;
    }

    sendSuccess(res, "Todo updated successfully", { todo });
};

const toggleTodo = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        sendError(res, "Invalid todo ID", HTTP_STATUS.BAD_REQUEST);
        return;
    }

    const todo = await TodoModel.findOne({ _id: id, userId });
    if (!todo) {
        sendError(res, "Todo not found", HTTP_STATUS.NOT_FOUND);
        return;
    }

    const wasCompleted = todo.completed;
    todo.completed = !wasCompleted;
    todo.completedAt = todo.completed ? new Date() : undefined;
    await todo.save();

    // When completing a todo, auto-create an expense
    if (!wasCompleted && todo.completed) {
        await ExpenseModel.create({
            userId,
            item: todo.title,
            amount: todo.amount,
            date: todo.date,
            category: todo.category,
            notes: todo.notes ? `[From Todo] ${todo.notes}` : "[From Todo]",
        });
    }

    // When un-completing a todo, remove the auto-created expense
    if (wasCompleted && !todo.completed) {
        await ExpenseModel.findOneAndDelete({
            userId,
            item: todo.title,
            amount: todo.amount,
            date: todo.date,
            category: todo.category,
        });
    }

    sendSuccess(res, `Todo ${todo.completed ? "completed" : "uncompleted"} successfully`, { todo });
};

const deleteTodo = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        sendError(res, "Invalid todo ID", HTTP_STATUS.BAD_REQUEST);
        return;
    }

    const todo = await TodoModel.findOneAndDelete({ _id: id, userId }).lean();
    if (!todo) {
        sendError(res, "Todo not found", HTTP_STATUS.NOT_FOUND);
        return;
    }

    // If the deleted todo was completed, also remove its auto-created expense
    if (todo.completed) {
        await ExpenseModel.findOneAndDelete({
            userId,
            item: todo.title,
            amount: todo.amount,
            date: todo.date,
            category: todo.category,
        });
    }

    sendSuccess(res, "Todo deleted successfully", { todo });
};

export { createTodo, getTodos, getTodoById, updateTodo, toggleTodo, deleteTodo };
