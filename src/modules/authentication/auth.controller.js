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
    const ip = req.ip;
    const userAgent = req.get("User-Agent");
    const {user, accessToken, refreshToken} = await authService.login(req.body, ip, userAgent);

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    })

    res.status(200).json({
        success: true,
        message: "User Logged In",
        user,
        accessToken,
    })
}

export const refreshToken = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if(!refreshToken){
        return res.status(401).json({
            success: false,
            message: "Refresh Token Not Found",
        })
    }

    const { accessToken, newRefreshToken } = await authService.refreshToken(refreshToken);

    res.cookie("refreshToken", newRefreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(200).json({
        success: true,
        message: "Access Token Refreshed Successfully",
        accessToken,
    });
}

export const verifyOTP = async (req, res) => {
    const { otp, email } = req.body;

    const user = await authService.verifyOTP(otp, email);

    res.status(200).json({
        success: true,
        message: "OTP Verified Successfully",
        user,
    });
}

export const requestOTP = async (req, res) => {}

export const logout = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    const { sessionId } = req.user;

    if(!refreshToken){
        return res.status(401).json({
            success: false,
            message: "Refresh Token Not Found",
        })
    }

    await authService.logout(refreshToken, sessionId);

    res.clearCookie("refreshToken");

    res.status(200).json({
        success: true,
        message: "User Logged Out Successfully",
    });
}

export const logoutAll = async (req, res) => {
    const { sessionId, id } = req.user;
    const refreshToken = req.cookies.refreshToken;

    if(!refreshToken){
        return res.status(401).json({
            success: false,
            message: "Refresh Token Not Found",
        })
    }

    await authService.logoutAll(refreshToken, sessionId, id);

    res.clearCookie("refreshToken");

    res.status(200).json({
        success: true,
        message: "User Logged Out From All Devices Successfully",
    });
}