import { axiosInstance } from "@/lib/axiosInstance";
import type { User } from "@/types/auth";

interface UserResponse {
    success: boolean;
    message: string;
    data: { user: User };
}

const updateProfile = async (payload: { name?: string; email?: string }): Promise<User> => {
    const { data } = await axiosInstance.put<UserResponse>("/user/profile", payload);
    return data.data.user;
};

const changePassword = async (payload: { currentPassword: string; newPassword: string }): Promise<void> => {
    await axiosInstance.put("/user/password", payload);
};

const uploadProfilePhoto = async (file: File): Promise<User> => {
    const formData = new FormData();
    formData.append("photo", file);
    const { data } = await axiosInstance.post<UserResponse>("/user/profile-photo", formData, {
        headers: { "Content-Type": undefined },
    });
    return data.data.user;
};

const removeProfilePhoto = async (): Promise<User> => {
    const { data } = await axiosInstance.delete<UserResponse>("/user/profile-photo");
    return data.data.user;
};

export const userService = { updateProfile, changePassword, uploadProfilePhoto, removeProfilePhoto };
