
import dotenv from "dotenv";

dotenv.config();

const PORT = Number(process.env.PORT || 7200);
const MONGO_URI = process.env.MONGO_URI;

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    throw new Error("PORT must be a valid TCP port");
}

if (!MONGO_URI) {
    throw new Error("MONGO_URI is not defined");
}

const config = {
    PORT,
    MONGO_URI,
};

export default config;
