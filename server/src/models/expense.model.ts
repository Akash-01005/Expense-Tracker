import mongoose, { Schema, type Document } from "mongoose";
import { ExpenseCategory } from "../types/expense.types.js";

export interface IExpense extends Document {
    userId: mongoose.Types.ObjectId;
    item: string;
    amount: number;
    date: Date;
    category: ExpenseCategory | string;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

const expenseSchema = new Schema<IExpense>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        item: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },
        amount: {
            type: Number,
            required: true,
            min: 0,
        },
        date: {
            type: Date,
            required: true,
            index: true,
        },
        category: {
            type: String,
            required: true,
            enum: Object.values(ExpenseCategory),
            index: true,
        },
        notes: {
            type: String,
            trim: true,
            maxlength: 500,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

expenseSchema.index({ userId: 1, date: -1 });
expenseSchema.index({ userId: 1, category: 1 });

const ExpenseModel = mongoose.model<IExpense>("Expense", expenseSchema);

export { ExpenseModel };
