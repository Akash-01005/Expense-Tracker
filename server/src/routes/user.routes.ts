import { Router } from "express";
import {
    updateProfile,
    changePassword,
    uploadProfilePhoto,
    removeProfilePhoto,
} from "../controllers/user.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { upload } from "../lib/upload.js";

const userRouter = Router();

userRouter.use(protect);

userRouter.put("/profile", updateProfile);
userRouter.put("/password", changePassword);
userRouter.post("/profile-photo", upload.single("photo"), uploadProfilePhoto);
userRouter.delete("/profile-photo", removeProfilePhoto);

export { userRouter };
