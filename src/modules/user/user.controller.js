import * as userService from "./user.service.js";

export const myProfile = async (req, res) => {
    const user =  await userService.myProfile(req.user.id);

    res.status(200).json({
        status: "success",
        data: {
            user
        }
    });
}