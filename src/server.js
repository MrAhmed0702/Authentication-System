import app from "./app.js";
import { connectDB } from "./config/database.js";
import config from "./config/config.js";

const startServer = async () => {
    try {
        await connectDB();

        app.listen(config.PORT, () => {
            console.log(`Server is running on port ${config.PORT}`);
        })
    } catch (error) {
        console.error("Error starting the server:", error);
    }
}

startServer();

vYNsUiIhYL9Qx15z