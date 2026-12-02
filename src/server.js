import app from "./app.js";
import { connectDB, disconnectDB } from "./config/database.js";
import config from "./config/config.js";

const SHUTDOWN_TIMEOUT = 15_000;

const startServer = async () => {
    try {
        await connectDB();

        const server = app.listen(config.PORT, () => {
            console.log(`Server is running on port ${config.PORT}`);
        })

        let isShuttingDown = false;

        const gracefulShutdown = async (signal) => {
            if (isShuttingDown) {
                return;
            }

            isShuttingDown = true;

            console.log(`${signal} received. Shutting down...`);

            const shutdownTimer = setTimeout(() => {
                 console.error("Shutdown timeout exceeded. Forcing shutdown...");

                // Close remaining HTTP connections
                server.closeAllConnections();

                process.exit(1);
            }, SHUTDOWN_TIMEOUT);

            server.close(async (error) => {
                if (error) {
                    console.error("Error closing HTTP server:", error);
                    process.exitCode = 1;
                }

                try {
                    await disconnectDB()

                    console.log("MongoDB connection closed");
                    console.log("Graceful shutdown completed");
                } catch (error) {
                    console.error("Error closing database:", error);
                    process.exitCode = 1;
                } finally {
                    clearTimeout(shutdownTimer);
                }
            })
        }

        process.on("SIGINT", () => {
            gracefulShutdown("SIGINT");
        })

        process.on("SIGTERM", () => {
            gracefulShutdown("SIGTERM");
        });

        server.on("error", async (error) => {
            console.error("HTTP server error:", error);
            if(!server.listening){
                try {
                    await disconnectDB();
                    console.log("MongoDB connection closed");
                } catch (dbError) {
                    console.error("Error closing database:", dbError);
                }
                process.exitCode = 1;
                return;
            }

            gracefulShutdown("HTTP server error");
        })

    } catch (error) {
        console.error("Error starting the server:", error);

        try {
            await disconnectDB();
        } catch (dbError) {
            console.error("Error closing database:", dbError);
        }

        process.exitCode = 1;
    }
}

startServer();