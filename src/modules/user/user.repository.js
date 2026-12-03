import User from "./user.model.js";

export const findUserById = async (userId) => {
    const user = await User.findById(userId);
    return user;
};