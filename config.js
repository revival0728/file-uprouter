const { loadEnvFile } = require("node:process");

loadEnvFile(".env");

module.exports = {
  port: process.env.PORT || 3000,
  keySeed: process.env.KEY_SEED || "",
  dns: process.env.DNS || "",
}