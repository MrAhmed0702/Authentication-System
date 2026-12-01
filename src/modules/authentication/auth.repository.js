import User from "../user/user.model.js";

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