import { rateLimit } from "express-rate-limit";

const otpVerificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many OTP verification attempts. Please try again after 15 minutes.",
  },
});

export default otpVerificationLimiter;
