const prisma = require("./prisma");

async function connectDatabase() {
    try {
        await prisma.$connect();
        console.log("Database connected successfully.");
    } catch (error) {
        console.error("Failed to connect to database.");
        console.error(error);
        process.exit(1);
    }
}

module.exports = connectDatabase;