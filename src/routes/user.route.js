import { Router } from "express";
import { verifyJwt } from "../middleware/auth.middleware.js";
import {
  register,
  verifyOTPAndRegister,
  login,
  logout,
  verifyOTPAndLogin,
} from "../controllers/user.controller.js";

const router = Router();

router.route("/register").post(register);
router.route("/verify-otp").post(verifyOTPAndRegister);
router.route("/login").post(login);
router.route("/verify-login-otp").post(verifyOTPAndLogin);
router.route("/logout").post(verifyJwt, logout);

export default router;
