import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
    createTodo,
    getTodos,
    getTodoById,
    updateTodo,
    toggleTodo,
    deleteTodo,
} from "../controllers/todo.controller.js";

const todoRouter = Router();

todoRouter.use(protect);

todoRouter.post("/", createTodo);
todoRouter.get("/", getTodos);
todoRouter.get("/:id", getTodoById);
todoRouter.put("/:id", updateTodo);
todoRouter.patch("/:id/toggle", toggleTodo);
todoRouter.delete("/:id", deleteTodo);

export { todoRouter };
