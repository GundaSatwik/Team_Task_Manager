const path = require("path");
const dotenv = require("dotenv");

const envPath = path.join(__dirname, "..", "..", ".env");
const envResult = dotenv.config({ path: envPath, override: true });

const mongoUri = envResult.parsed?.MONGO_URI || process.env.MONGO_URI;
const jwtSecret = envResult.parsed?.JWT_SECRET || process.env.JWT_SECRET;
const port = Number(envResult.parsed?.PORT) || Number(process.env.PORT) || 5000;

module.exports = { envResult, envPath, mongoUri, jwtSecret, port };
