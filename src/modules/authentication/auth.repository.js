import User from "../user/user.model.js";
import OTP from "../OTP/otp.model.js";
import Session from "../session/session.model.js";

export const existsByUsernameOrByEmail = async (username, email) => {
  const user = await User.exists({
    $or: [{ username }, { email }],
  });

  return Boolean(user);
};

export const createUser = async (userData) => {
  return User.create(userData);
};

export const createUserOTP = async (otpData) => {
  return OTP.create(otpData);
};

export const findOTP = async (email, purpose) => {
  const otpDocument = await OTP.findOne({
    email,
    purpose,
    expiresAt: { $gt: new Date() }, // Check if the OTP has not expired
  });

  return otpDocument;
};

export const incrementOTPAttempts = async (otpId, otpHash, maxAttempts, purpose) => {
  return OTP.findOneAndUpdate(
    {
      _id: otpId,
      otpHash,
      purpose,
      attempts: { $lt: maxAttempts },
      expiresAt: { $gt: new Date() },
    },
    {
      $inc: { attempts: 1 },
    },
    {
      new: true,
    },
  );
};

export const findUserByIdAndUpdate = async (userId) => {
  return User.findOneAndUpdate(
    {
      _id: userId,
      isVerified: false,
    },
    {
      $set: { isVerified: true },
    },
    {
      new: true,
    },
  );
};

export const deleteOTPDocument = async (otpId, purpose, otpHash) => {
  return OTP.deleteOne({
    _id: otpId,
    purpose,
    otpHash,
  });
};

export const consumeOTP = async (otpId, otpHash, maxAttempts, purpose) => {
  return OTP.findOneAndDelete({
    _id: otpId,
    purpose,
    otpHash,
    attempts: { $lt: maxAttempts },
    expiresAt: { $gt: new Date() },
  });
};

export const findUserByEmail = async (email) => {
  const user = await User.findOne({ email }).select("+password");
  return user;
};

export const createSession = async (sessionData) => {
  return Session.create(sessionData);
};

export const findSessionById = async (sessionId) => {
  const session = await Session.findById(sessionId);
  return session;
};

export const revokeSession = async (sessionId, refreshTokenHash) => {
  return Session.findOneAndUpdate(
    {
      _id: sessionId,
      refreshTokenHash,
      revoked: false,
    },
    {
      $set: {
        revoked: true,
      },
    },
    {
      new: true,
    },
  );
};

export const findSessionByRTHash = async (refreshTokenHash) => {
  const session = await Session.findOne({
    refreshTokenHash,
    revoked: false,
  });

  return session;
};

export const rotateSessionRefreshToken = async (
  refreshTokenHash,
  newRefreshTokenHash,
) => {
  return Session.findOneAndUpdate(
    {
      refreshTokenHash,
      revoked: false,
    },
    {
      $set: { refreshTokenHash: newRefreshTokenHash },
    },
    {
      new: true,
    },
  );
};

export const revokeAllSessions = async (userId) => {
  return Session.updateMany(
    {
      user: userId,
      revoked: false,
    },
    {
      $set: { revoked: true },
    },
  );
};

export const replaceOTP = async (otpData) => {
  const { email, purpose } = otpData;

  try {
    return await OTP.findOneAndUpdate(
      { email, purpose },
      { $set: otpData },
      { new: true, upsert: true, runValidators: true },
    );
  } catch (error) {
    if (error.code === 11000) {
      const updatedOTP = await OTP.findOneAndUpdate(
        { email, purpose },
        { $set: otpData },
        { new: true, upsert: false, runValidators: true },
      );

      if (!updatedOTP) {
        throw new Error("Failed to replace OTP challenge");
      }

      return updatedOTP;
    }

    throw error;
  }
};

export const findUserForOTP = async (email) => {
  return User.findOne({ email });
};

export const deleteOTPByIdAndEmailAndPurpose = async (
  otpId,
  email,
  purpose,
  otpHash,
) => {
  return OTP.findOneAndDelete({
    _id: otpId,
    email,
    purpose,
    otpHash,
  });
};
