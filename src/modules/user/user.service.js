import * as userRepository from "./user.repository.js";
import AppError from "../../utils/AppError.js";

export const myProfile = async (userId) => {
    const user = await userRepository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
    };
}