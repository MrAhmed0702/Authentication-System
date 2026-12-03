import { z } from "zod";

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must contain at least 3 characters")
    .max(30, "Username cannot exceed 30 characters"),

  email: z
    .string()
    .trim()
    .pipe(z.email("Invalid email address"))
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .max(128, "Password cannot exceed 128 characters"),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .pipe(z.email("Invalid email address"))
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(1, "Password is required")
    .max(128, "Password is too long"),
});

export const verifyOTPSchema = z.object({
  email: z
    .string()
    .trim()
    .pipe(z.email("Invalid email address"))
    .transform((value) => value.toLowerCase()),

  otp: z.string().regex(/^\d{6}$/, "OTP must contain exactly 6 digits"),
});

export const requestOTPSchema = z.object({
  email: z
    .string()
    .trim()
    .pipe(z.email("Invalid email address"))
    .transform((email) => email.toLowerCase()),
});