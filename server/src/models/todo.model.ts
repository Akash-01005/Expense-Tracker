import mongoose, { Schema, type Document } from "mongoose";
import { ExpenseCategory } from "../types/expense.types.js";

export interface ITodo extends Document {
    userId: mongoose.Types.ObjectId;
    title: string;
    amount: number;
    date: Date;
    category: ExpenseCategory | string;
    notes?: string;
    completed: boolean;
    completedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const todoSchema = new Schema<ITodo>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        title: {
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
        completed: {
            type: Boolean,
            default: false,
        },
        completedAt: {
            type: Date,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

todoSchema.index({ userId: 1, date: -1 });
todoSchema.index({ userId: 1, completed: 1 });

const TodoModel = mongoose.model<ITodo>("Todo", todoSchema);

export { TodoModel };
