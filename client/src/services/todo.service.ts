import { axiosInstance } from "@/lib/axiosInstance";
import type { Todo, CreateTodoPayload, UpdateTodoPayload, TodoFilters } from "@/types/todo";

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

const createTodo = async (payload: CreateTodoPayload): Promise<Todo> => {
    const { data } = await axiosInstance.post<ApiResponse<{ todo: Todo }>>("/todos", payload);
    return data.data.todo;
};

const getTodos = async (filters?: TodoFilters): Promise<{ todos: Todo[]; count: number }> => {
    const { data } = await axiosInstance.get<ApiResponse<{ todos: Todo[]; count: number }>>("/todos", {
        params: filters,
    });
    return data.data;
};

const getTodoById = async (id: string): Promise<Todo> => {
    const { data } = await axiosInstance.get<ApiResponse<{ todo: Todo }>>(`/todos/${id}`);
    return data.data.todo;
};

const updateTodo = async (id: string, payload: UpdateTodoPayload): Promise<Todo> => {
    const { data } = await axiosInstance.put<ApiResponse<{ todo: Todo }>>(`/todos/${id}`, payload);
    return data.data.todo;
};

const toggleTodo = async (id: string): Promise<Todo> => {
    const { data } = await axiosInstance.patch<ApiResponse<{ todo: Todo }>>(`/todos/${id}/toggle`);
    return data.data.todo;
};

const deleteTodo = async (id: string): Promise<Todo> => {
    const { data } = await axiosInstance.delete<ApiResponse<{ todo: Todo }>>(`/todos/${id}`);
    return data.data.todo;
};

export const todoService = {
    createTodo,
    getTodos,
    getTodoById,
    updateTodo,
    toggleTodo,
    deleteTodo,
};
