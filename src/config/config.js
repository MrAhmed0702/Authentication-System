import AppError from "../utils/AppError";
import dotenv from "dotenv";

dotenv.config();

const PORT = Number(process.env.PORT || 7200);
const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET;

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    throw new AppError("PORT must be a valid TCP port",500);
}

if (!MONGO_URI) {
    throw new AppError("MONGO_URI is not defined",500);
}

if(!JWT_SECRET){
    throw new AppError("JWT Secret is not defined in the environment variables", 500);
}

const config = {
    PORT,
    MONGO_URI,
    JWT_SECRET,
};

export default config;
