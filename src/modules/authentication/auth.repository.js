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

export const findOTP = async (otp, email) => {
    const otpDocument = await OTP.findOne({
        otpHash: otp,
        email
    });

    return otpDocument;
}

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

export const deleteOTPDocument = async (userId, email) => {
    return OTP.deleteMany({
        user: userId,
        email,
    })
}

export const findUserByNameAndEmail = async (username, email) => {
    const user = await User.findOne({
        username,
        email
    });

    return user;
}