import * as authService from "./auth.service.js";

export const register = async (req, res) => {
    const user = await authService.register(req.body);

    res.status(201).json({
        success: true,
        message: "User Registered Successfully",
        user
    })
}

export const login = async (req, res) => {
    const user = await authService.login(req.body);

    res.status(200).json({
        success: true,
        message: "User Logged In",
        user,
        token,
    })
}