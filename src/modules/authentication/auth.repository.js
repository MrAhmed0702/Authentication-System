import User from "../user/user.model.js";
import OTP from "../OTP/otp.model.js";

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