import * as authRepository from "./auth.repository.js";
import * as argon2 from "argon2";
import AppError from "../../utils/AppError.js";

export const register = async (user) => {
    const isAlreadyRegistered = await authRepository.existsByUsernameOrByEmail(user.username, user.email);

    if (isAlreadyRegistered) {
        throw new AppError("Username or Email is already registered", 409);
    }

    const hashedPassword = await argon2.hash(
        user.password,
        {
            type: argon2.argon2id
        }
    );

    try {
        const createdUser = await authRepository.createUser({
            username: user.username,
            email: user.email,
            password: hashedPassword,
        });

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
}

export const login = async(userData) => {

}