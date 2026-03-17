import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import { authRouter } from "./routes/auth.routes.js";
import { expenseRouter } from "./routes/expense.routes.js";
import { budgetRouter } from "./routes/budget.routes.js";
import { userRouter } from "./routes/user.routes.js";
import { todoRouter } from "./routes/todo.routes.js";
import { sendError } from "./lib/response.js";
import { HTTP_STATUS } from "./constants/http.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRouter);
app.use("/api/expenses", expenseRouter);
app.use("/api/budgets", budgetRouter);
app.use("/api/user", userRouter);
app.use("/api/todos", todoRouter);

app.use((_req, res) => {
    sendError(res, "Route not found", HTTP_STATUS.NOT_FOUND);
});

const start = async (): Promise<void> => {
    await connectDB();
    const port = process.env["PORT"] ?? 3000;
    app.listen(port, () => {
        console.log(`Server running on port ${port}...`);
    });
};

start();