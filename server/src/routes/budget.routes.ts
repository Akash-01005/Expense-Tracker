import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
    createBudget,
    getBudgets,
    getBudgetsWithSpending,
    getBudgetById,
    updateBudget,
    deleteBudget,
    getBudgetSummary,
} from "../controllers/budget.controller.js";

const budgetRouter = Router();

budgetRouter.use(protect);

budgetRouter.get("/analytics/spending", getBudgetsWithSpending);
budgetRouter.get("/analytics/summary", getBudgetSummary);

budgetRouter.post("/", createBudget);
budgetRouter.get("/", getBudgets);
budgetRouter.get("/:id", getBudgetById);
budgetRouter.put("/:id", updateBudget);
budgetRouter.delete("/:id", deleteBudget);

export { budgetRouter };


