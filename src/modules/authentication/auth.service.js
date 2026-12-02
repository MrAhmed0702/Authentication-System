import * as authRepository from "./auth.repository.js";
import * as argon2 from "argon2";
import AppError from "../../utils/AppError.js";
import jwt from "jsonwebtoken";
import config from "../../config/config.js";
import { sendEmail } from "../../services/email.service.js";
import generateOTP from "../../utils/generateOTP.js";
import getOTPhtml from "../../utils/getOTPhtml.js";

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

    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

    await authRepository.createUserOTP({
        email: user.email,
        user: createdUser._id,
        otpHash,
    })

    await sendEmail(
        user.email,
        "OTP Verification",
        `Your OTP is ${otp}`,
        html
    )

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
    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
    const otpDocument = await authRepository.findOTP(otpHash, email);

    if(!otpDocument){
        throw new AppError("Invalid OTP", 400);
    }

    const user = await authRepository.findUserByIdAndUpdate(otpDocument.user);

    await authRepository.deleteOTPDocument(otpDocument.user, email);

    return user;
}

export const login = async (userData) => {
    const user = await authRepository.findUserByNameAndEmail(userData.username, userData.email);

    if(!user){
        throw new AppError("Invalid username or email", 401);
    }

    if(!user.isVerified){
        throw new AppError("User is not verified", 401);
    }

    const isPasswordValid = await argon2.verify(user.password, userData.password);

    if(!isPasswordValid){
        throw new AppError("Invalid password", 401);
    }

    const accessToken = jwt.sign(
        {
            id: user._id,
            role: user.role,
        },
        config.JWT_SECRET,
        {
            expiresIn: "15m",
        }
    );

    const refreshToken = jwt.sign(
        {
            id: user._id,
            role: user.role,
        },
        config.JWT_SECRET,
        {
            expiresIn: "7d",
        }
    );

    const userDataResponse = {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
    }
    
    return {
        user: userDataResponse,
        accessToken,
        refreshToken,
    }
};

export const refreshToken = async (refreshToken) => {
  const decodedToken = jwt.verify(refreshToken, config.JWT_SECRET);

  const newAccessToken = jwt.sign(
    {
      id: decodedToken.id,
    },
    config.JWT_SECRET,
    {
      expiresIn: "15m",
    },
  );

  const newRefreshToken = jwt.sign(
    {
      id: decodedToken.id,
    },
    config.JWT_SECRET,
    {
      expiresIn: "7d",
    },
  );

  return {
    accessToken: newAccessToken,
    newRefreshToken,
  };
};
