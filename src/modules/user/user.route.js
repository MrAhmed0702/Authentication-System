import express from "express";
import * as userController from "./user.controller.js";

const router = express();

/*
** /api/v1/user/me
*/
router.get("/me", userController.myProfile);

export default router;