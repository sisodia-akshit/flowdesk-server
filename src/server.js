require("dotenv").config();
const http = require("http");

const connectDatabase = require("./config/database");
const { initSocket } = require("./config/socket");
process.on("uncaughtException", (err) => {
    console.error("UNCAUGHT EXCEPTION! Shutting down...");
    console.error(err.name, err);
    process.exit(1);
});

const app = require("./app");


let httpServer;
const PORT = process.env.PORT || 8000;

async function bootstrap() {
    try {
        await connectDatabase();

        httpServer = http.createServer(app);
        initSocket(httpServer);

        httpServer.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.log("Failed to create server:", error);
        process.exit(1);
    }
}

bootstrap();

process.on("unhandledRejection", (err) => {
    console.error("UNHANDLED REJECTION! Shutting down...");
    console.error(err.name, err);
    httpServer.close(() => process.exit(1));
});

const shutdown = (signal) => {
    console.log(`${signal} received. Shutting down...`);
    setTimeout(() => process.exit(0), 3000).unref();
    httpServer.close(() => process.exit(0));
    httpServer.closeAllConnections();
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));