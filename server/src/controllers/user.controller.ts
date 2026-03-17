import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { UserModel } from "../models/user.model.js";
import { hashPassword, comparePassword } from "../lib/hash.js";
import { sendSuccess, sendError } from "../lib/response.js";
import { HTTP_STATUS } from "../constants/http.js";
import { getCloudinary } from "../config/cloudinary.js";
import type { UpdateProfileBody, ChangePasswordBody } from "../types/user.types.js";

const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.user) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const { name, email } = req.body as UpdateProfileBody;

    const user = await UserModel.findById(req.user.userId);
    if (!user) {
        sendError(res, "User not found", HTTP_STATUS.NOT_FOUND);
        return;
    }

    if (email && email !== user.email) {
        const existing = await UserModel.findOne({ email });
        if (existing) {
            sendError(res, "Email is already in use", HTTP_STATUS.CONFLICT);
            return;
        }
        user.email = email;
    }

    if (name) user.name = name;

    await user.save();
    sendSuccess(res, "Profile updated successfully", { user });
};

const changePassword = async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.user) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const { currentPassword, newPassword } = req.body as ChangePasswordBody;

    if (!currentPassword || !newPassword) {
        sendError(res, "Current password and new password are required", HTTP_STATUS.BAD_REQUEST);
        return;
    }

    if (newPassword.length < 6) {
        sendError(res, "New password must be at least 6 characters", HTTP_STATUS.BAD_REQUEST);
        return;
    }

    const user = await UserModel.findById(req.user.userId).select("+password");
    if (!user) {
        sendError(res, "User not found", HTTP_STATUS.NOT_FOUND);
        return;
    }

    const isMatch = await comparePassword(currentPassword, user.password);
    if (!isMatch) {
        sendError(res, "Current password is incorrect", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    user.password = await hashPassword(newPassword);
    await user.save();

    sendSuccess(res, "Password changed successfully");
};

const uploadProfilePhoto = async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.user) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    if (!req.file) {
        sendError(res, "No image file provided", HTTP_STATUS.BAD_REQUEST);
        return;
    }

    const user = await UserModel.findById(req.user.userId);
    if (!user) {
        sendError(res, "User not found", HTTP_STATUS.NOT_FOUND);
        return;
    }

    try {
        const cloudinary = getCloudinary();

        // Delete old photo from Cloudinary if exists
        if (user.profilePhotoId) {
            await cloudinary.uploader.destroy(user.profilePhotoId).catch(() => {});
        }

        // Upload new photo
        const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: "expense-tracker/avatars",
                    transformation: [{ width: 300, height: 300, crop: "fill", gravity: "face" }],
                },
                (error, result) => {
                    if (error || !result) reject(error ?? new Error("Upload failed"));
                    else resolve(result);
                }
            );
            stream.end(req.file!.buffer);
        });

        user.profilePhoto = result.secure_url;
        user.profilePhotoId = result.public_id;
        await user.save();

        sendSuccess(res, "Profile photo updated successfully", { user });
    } catch (err) {
        sendError(res, "Failed to upload photo", HTTP_STATUS.INTERNAL_SERVER_ERROR);
    }
};

const removeProfilePhoto = async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.user) {
        sendError(res, "Unauthorized", HTTP_STATUS.UNAUTHORIZED);
        return;
    }

    const user = await UserModel.findById(req.user.userId);
    if (!user) {
        sendError(res, "User not found", HTTP_STATUS.NOT_FOUND);
        return;
    }

    if (user.profilePhotoId) {
        await getCloudinary().uploader.destroy(user.profilePhotoId).catch(() => {});
    }

    user.profilePhoto = "";
    user.profilePhotoId = "";
    await user.save();

    sendSuccess(res, "Profile photo removed successfully", { user });
};

export { updateProfile, changePassword, uploadProfilePhoto, removeProfilePhoto };
