import { Router } from "express";
import { UserRegister, UserLogin, UserLogout } from "../controllers/user.controller.js";

const userRouter = Router();

userRouter.route("/register").post(UserRegister);
userRouter.route("/login").post(UserLogin);
userRouter.route("/logout").post(UserLogout);

export default userRouter;