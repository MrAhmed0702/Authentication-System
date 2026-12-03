import express from "express";
import * as authController from "./auth.controller.js";
import validate from "../../middleware/validate.middleware.js";
import { registerSchema, loginSchema, verifyOTPSchema, requestOTPSchema } from "./auth.validation.js";
import otpGenerationLimiter from "../../middleware/otpGenerationLimiter.middleware.js";
import loginRateLimiter from "../../middleware/loginRateLimiter.middleware.js";
import otpVerificationLimiter from "../../middleware/otpVerificationLimiter.middleware.js";
import { authenticateAccessToken } from "../../middleware/auth.middleware.js";

const route = express.Router();

/*
** POST /api/v1/auth/register
*/
route.post("/register", otpGenerationLimiter, validate(registerSchema), authController.register);

/*
** POST /api/v1/auth/login
*/
route.post("/login", loginRateLimiter, validate(loginSchema), authController.login);

/*
** POST /api/v1/auth/refresh-token
*/
route.post("/refresh-token", authController.refreshToken);

/*
** POST /api/v1/auth/verify-otp
*/
route.post("/verify-otp", otpVerificationLimiter, validate(verifyOTPSchema), authController.verifyOTP);

/*
** POST /api/v1/auth/request-otp
*/
route.post("/request-otp", otpGenerationLimiter, validate(requestOTPSchema), authController.requestOTP);

/*
** POST /api/v1/auth/logout
*/
route.post("/logout", authenticateAccessToken, authController.logout);

/*
** POST /api/v1/auth/logout-all
*/
route.post("/logout-all", authenticateAccessToken, authController.logoutAll);

export default route;