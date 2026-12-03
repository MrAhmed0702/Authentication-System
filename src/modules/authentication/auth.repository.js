import User from "../user/user.model.js";
import OTP from "../OTP/otp.model.js";
import Session from "../session/session.model.js";

export const existsByUsernameOrByEmail = async (username, email) => {
    const user = await User.exists({
        $or: [
            {username},
            {email}
        ]
    })

    return Boolean(user);
}

export const createUser = async (userData) => {
    return User.create(userData);
}

export const createUserOTP = async (otpData) => {
    return OTP.create(otpData);
}

export const findOTP = async (email) => {
    const otpDocument = await OTP.findOne({
        email,
        expiresAt: { $gt: new Date() } // Check if the OTP has not expired
    });

    return otpDocument;
}

export const incrementOTPAttempts = async (otpId, maxAttempts) => {
  return OTP.findOneAndUpdate(
    {
      _id: otpId,
      attempts: { $lt: maxAttempts },
      expiresAt: { $gt: new Date() },
    },
    {
      $inc: { attempts: 1 },
    },
    {
      new: true,
    }
  );
};

export const findUserByIdAndUpdate = async (userId) => {
    const user = await User.findByIdAndUpdate(
        userId,
        {
            isVerified: true
        },
        { 
            new: true
        }
    );

    return user;
}

export const deleteOTPDocument = async (otpId) => {
    return OTP.deleteOne({
        _id: otpId
    })
}

export const consumeOTP = async (otpId, otpHash, maxAttempts) => {
  return OTP.findOneAndDelete({
    _id: otpId,
    otpHash,
    attempts: { $lt: maxAttempts },
    expiresAt: { $gt: new Date() },
  });
};

export const findUserByEmail = async (email) => {
    const user = await User.findOne({email}).select("+password");
    return user;
}

export const createSession = async (sessionData) => {
    return Session.create(sessionData);
}

export const findSessionById = async (sessionId) => {
    const session = await Session.findById(sessionId);
    return session;
}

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
        }
    );
};

export const findSessionByRTHash = async (refreshTokenHash) => {
    const session = await Session.findOne({
        refreshTokenHash,
        revoked: false,
    });

    return session;
}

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