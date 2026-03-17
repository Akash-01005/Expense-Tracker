export interface UpdateProfileBody {
    name?: string;
    email?: string;
}

export interface ChangePasswordBody {
    currentPassword: string;
    newPassword: string;
}
