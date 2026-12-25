const { loadEnvFile } = require("node:process");

loadEnvFile(".env");

const stringToInt = (env, value) => (env ? parseInt(env) : value);

module.exports = {
  port: process.env.PORT || 3000,
  keySeed: process.env.KEY_SEED || "",
  dns: process.env.DNS || "",
  rateLimit: stringToInt(process.env.RATE_LIMIT, 10),
  fileLimit: process.env.FILE_LIMIT || "100mb",
}