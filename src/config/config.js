import AppError from "../utils/AppError.js";
import dotenv from "dotenv";

dotenv.config();

const PORT = Number(process.env.PORT || 7200);
const MONGO_URI = process.env.MONGO_URI;
const JWT_ACCESS_TOKEN_SECRET = process.env.JWT_ACCESS_TOKEN_SECRET;
const JWT_REFRESH_TOKEN_SECRET = process.env.JWT_REFRESH_TOKEN_SECRET;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REFRESH_TOKEN = process.env.GOOGLE_REFRESH_TOKEN;
const GOOGLE_USER = process.env.GOOGLE_USER;
const OTP_HMAC_SECRET = process.env.OTP_HMAC_SECRET;

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    throw new AppError("PORT must be a valid TCP port",500);
}

if (!MONGO_URI) {
    throw new AppError("MONGO_URI is not defined",500);
}

if(!JWT_ACCESS_TOKEN_SECRET){
    throw new AppError("JWT_ACCESS_TOKEN_SECRET is not defined in the environment variables", 500);
}

if(!JWT_REFRESH_TOKEN_SECRET){
    throw new AppError("JWT_REFRESH_TOKEN_SECRET is not defined in the environment variables", 500);
}

if(!GOOGLE_CLIENT_ID){
    throw new AppError("GOOGLE_CLIENT_ID is not defined in the environment variables", 500);
}

if(!GOOGLE_CLIENT_SECRET){
    throw new AppError("GOOGLE_CLIENT_SECRET is not defined in the environment variables", 500);
}

if(!GOOGLE_REFRESH_TOKEN){
    throw new AppError("GOOGLE_REFRESH_TOKEN is not defined in the environment variables", 500);
}

if(!GOOGLE_USER){
    throw new AppError("GOOGLE_USER is not defined in the environment variables", 500);
}

if(!OTP_HMAC_SECRET){
    throw new AppError("OTP_HMAC_SECRET is not defined in the environment variables", 500);
}

const config = {
    PORT,
    MONGO_URI,
    JWT_ACCESS_TOKEN_SECRET,
    JWT_REFRESH_TOKEN_SECRET,
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    GOOGLE_REFRESH_TOKEN,
    GOOGLE_USER,
    OTP_HMAC_SECRET,
};

export default config;