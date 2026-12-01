import express from "express";
import morgan from "morgan";
import notFoundMiddleware from "./middleware/notFound.middleware";
import errorMiddleware from "./middleware/error.middleware";

const app = express();

app.use(express.json());
app.use(morgan("dev"));

//Routes


//404 Middleware
app.use(notFoundMiddleware);

//Centralized error middleware
app.use(errorMiddleware);

export default app;