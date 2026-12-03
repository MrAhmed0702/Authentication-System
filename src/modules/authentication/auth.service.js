import * as authRepository from "./auth.repository.js";
import * as argon2 from "argon2";
import AppError from "../../utils/AppError.js";
import jwt from "jsonwebtoken";
import config from "../../config/config.js";
import { sendEmail } from "../../services/email.service.js";
import generateOTP from "../../utils/generateOTP.js";
import getOTPhtml from "../../utils/getOTPhtml.js";
import { hashOTP, verifyOTPHash } from "../../utils/otp.util.js";

const MAX_OTP_ATTEMPTS = 5;

export const register = async (user) => {
  const isAlreadyRegistered = await authRepository.existsByUsernameOrByEmail(
    user.username,
    user.email,
  );

  if (isAlreadyRegistered) {
    throw new AppError("Username or Email is already registered", 409);
  }

  const hashedPassword = await argon2.hash(user.password, {
    type: argon2.argon2id,
  });

  try {
    const createdUser = await authRepository.createUser({
      username: user.username,
      email: user.email,
      password: hashedPassword,
    });

    const otp = generateOTP();
    const html = getOTPhtml(otp);

    const otpHash = hashOTP(otp);

    await authRepository.createUserOTP({
      email: user.email,
      user: createdUser._id,
      otpHash,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
    });

    await sendEmail(user.email, "OTP Verification", `Your OTP is ${otp}`, html);

    return {
      id: createdUser._id,
      username: createdUser.username,
      email: createdUser.email,
      role: createdUser.role,
      isVerified: createdUser.isVerified,
      createdAt: createdUser.createdAt,
    };
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError("Username or email is already registered", 409);
    }

    throw error;
  }
};

export const verifyOTP = async (otp, email) => {
  const otpDocument = await authRepository.findOTP(email);

  if (!otpDocument) {
    throw new AppError("Invalid OTP", 400);
  }

  const isValidOTP = verifyOTPHash(otp, otpDocument.otpHash);

  if (otpDocument.attempts >= MAX_OTP_ATTEMPTS) {
    await authRepository.deleteOTPDocument(otpDocument._id);

    throw new AppError(
      "Maximum OTP attempts exceeded. Request a new OTP.",
      429,
    );
  }

  if (!isValidOTP) {
    const updatedOTP = await authRepository.incrementOTPAttempts(
      otpDocument._id,
      MAX_OTP_ATTEMPTS,
    );

    if (!updatedOTP) {
      await authRepository.deleteOTPDocument(otpDocument._id);

      throw new AppError(
        "Maximum OTP attempts exceeded. Request a new OTP.",
        429,
      );
    }

    if (updatedOTP.attempts >= MAX_OTP_ATTEMPTS) {
      await authRepository.deleteOTPDocument(otpDocument._id);

      throw new AppError(
        "Maximum OTP attempts exceeded. Request a new OTP.",
        429,
      );
    }

    throw new AppError("Invalid OTP", 400);
  }

  const consumedOTP = await authRepository.consumeOTP(
    otpDocument._id,
    otpDocument.otpHash,
    MAX_OTP_ATTEMPTS,
  );

  if (!consumedOTP) {
    throw new AppError("Invalid or expired OTP", 400);
  }

  const user = await authRepository.findUserByIdAndUpdate(consumedOTP.user);

  return user;
};

export const login = async (userData, ip, userAgent) => {
  const user = await authRepository.findUserByEmail(userData.email);

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.isVerified) {
    throw new AppError("User is not verified", 401);
  }

  const isPasswordValid = await argon2.verify(user.password, userData.password);

  if (!isPasswordValid) {
    throw new AppError("Invalid password", 401);
  }

  const refreshToken = jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    config.JWT_REFRESH_TOKEN_SECRET,
    {
      expiresIn: "7d",
    },
  );

  const refreshTokenHash = hashOTP(refreshToken);

  const session = await authRepository.createSession({
    user: user._id,
    refreshTokenHash,
    ip,
    userAgent,
  });

  const accessToken = jwt.sign(
    {
      id: user._id,
      role: user.role,
      sessionId: session._id,
    },
    config.JWT_ACCESS_TOKEN_SECRET,
    {
      expiresIn: "15m",
    },
  );

  const userDataResponse = {
    id: user._id,
    username: user.username,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
  };

  return {
    user: userDataResponse,
    accessToken,
    refreshToken,
  };
};

export const refreshToken = async (refreshToken) => {
  const decodedToken = jwt.verify(
    refreshToken,
    config.JWT_REFRESH_TOKEN_SECRET,
  );

  const refreshTokenHash = hashOTP(refreshToken);

  const session = await authRepository.findSessionByRTHash(refreshTokenHash);

  if (!session) {
    throw new AppError("Session not found", 404);
  }

  if (session.revoked) {
    throw new AppError("Session has been revoked", 403);
  }

  const newAccessToken = jwt.sign(
    {
      id: decodedToken.id,
      role: decodedToken.role,
      sessionId: session._id,
    },
    config.JWT_ACCESS_TOKEN_SECRET,
    {
      expiresIn: "15m",
    },
  );

  const newRefreshToken = jwt.sign(
    {
      id: decodedToken.id,
      role: decodedToken.role,
    },
    config.JWT_REFRESH_TOKEN_SECRET,
    {
      expiresIn: "7d",
    },
  );

  const newRefreshTokenHash = hashOTP(newRefreshToken);

  session.refreshTokenHash = newRefreshTokenHash;
  await session.save();

  return {
    accessToken: newAccessToken,
    newRefreshToken,
  };
};

export const logout = async (refreshToken, sessionId) => {
  const session = await authRepository.findSessionById(sessionId);

  if (!session) {
    throw new AppError("Session not found", 404);
  }

  const isRefreshTokenValid = verifyOTPHash(
    refreshToken,
    session.refreshTokenHash,
  );

  if (!isRefreshTokenValid) {
    throw new AppError("Invalid refresh token", 401);
  }

  const revokedSession = await authRepository.revokeSession(
    sessionId,
    session.refreshTokenHash,
  );

  if (!revokedSession) {
    throw new AppError("Session is already revoked or invalid", 403);
  }

  return;
};

export const logoutAll = async (refreshToken, sessionId, userId) => {
  const session = await authRepository.findSessionById(sessionId);

  if (!session) {
    throw new AppError("Session not found", 404);
  }

  const isRefreshTokenValid = verifyOTPHash(
    refreshToken,
    session.refreshTokenHash,
  );

  if (!isRefreshTokenValid) {
    throw new AppError("Invalid refresh token", 401);
  }

  if (session.revoked) {
    throw new AppError("Session has been revoked", 403);
  }

  await authRepository.revokeAllSessions(userId);

  return;
};
