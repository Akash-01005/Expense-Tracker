export interface Todo {
    _id: string;
    userId: string;
    title: string;
    amount: number;
    date: string;
    category: string;
    notes?: string;
    completed: boolean;
    completedAt?: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateTodoPayload {
    title: string;
    amount: number;
    date: string;
    category: string;
    notes?: string;
}

export interface UpdateTodoPayload {
    title?: string;
    amount?: number;
    date?: string;
    category?: string;
    notes?: string;
}

export interface TodoFilters {
    month?: number;
    year?: number;
    completed?: string;
    search?: string;
}
