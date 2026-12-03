import express from "express";
import * as userController from "./user.controller.js";
import { authenticateAccessToken } from "../../middleware/auth.middleware.js";

const route = express.Router();

/*
** /api/v1/user/me
*/
route.get("/me", authenticateAccessToken, userController.myProfile);

export default route;