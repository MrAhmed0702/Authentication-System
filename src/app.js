import express from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import notFoundMiddleware from "./middleware/notFound.middleware.js";
import errorMiddleware from "./middleware/error.middleware.js";

import authRoutes from "./modules/authentication/auth.route.js";
import userRoutes from "./modules/user/user.route.js";

const app = express();

app.use(express.json());
app.use(morgan("dev"));
app.use(cookieParser());

//Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/user", userRoutes);

//404 Middleware
app.use(notFoundMiddleware);

//Centralized error middleware
app.use(errorMiddleware);

export default app;