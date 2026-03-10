import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
    createExpense,
    getExpenses,
    getExpenseById,
    updateExpense,
    deleteExpense,
    getDashboardStats,
    getMonthlyExpenses,
    getCategoryExpenses,
} from "../controllers/expense.controller.js";

const expenseRouter = Router();

expenseRouter.use(protect);

expenseRouter.get("/analytics/dashboard", getDashboardStats);
expenseRouter.get("/analytics/monthly", getMonthlyExpenses);
expenseRouter.get("/analytics/categories", getCategoryExpenses);

expenseRouter.post("/", createExpense);
expenseRouter.get("/", getExpenses);
expenseRouter.get("/:id", getExpenseById);
expenseRouter.put("/:id", updateExpense);
expenseRouter.delete("/:id", deleteExpense);

export { expenseRouter };


