import express from "express";
import * as authController from "./auth.controller.js";
import validate from "../../middleware/validate.middleware.js";
import { registerSchema, loginSchema } from "./auth.validation.js";

const router = express.Router();

/*
** POST /api/v1/auth/register
*/
router.post("/register", validate(registerSchema), authController.register);

/*
** POST /api/v1/auth/login
*/
router.post("/login", validate(loginSchema), authController.login);

/*
** GET /api/v1/auth/refresh-token
*/
router.get("/refresh-token", authController.refreshToken);

/*
** GET /api/v1/auth/verify-otp
*/
router.get("/verify-otp", authController.verifyOTP);

export default router;