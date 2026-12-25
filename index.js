const express = require("express");
const path = require("node:path");
const crypto = require("node:crypto");
const { rateLimit } = require("express-rate-limit");
const sha256 = () => crypto.createHash("sha256");
const app = express();
const file = require("./file");
const config = require("./config");
const logger = require("./log");
const authKey = sha256().update(config.keySeed).digest("hex");

if (config.dns.length === 0) {
  console.log("dns is empty");
  process.exit(1);
}

if (config.keySeed.length === 0) {
  console.log("keySeed is empty");
  process.exit(1);
}

app.use(express.static(path.join(__dirname, "files")));

const uploadLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: config.rateLimit,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    error: "Too many requests",
  },
});

function authenticate(req, res, next) {
  if (!("key" in req.body)) {
    res.status(400).json({ error: "missing body arguments" });
    return;
  }
  const { key } = req.body;
  const hash = (value) => sha256().update(value).digest();
  const timingSafeEqual = crypto.timingSafeEqual;
  if (timingSafeEqual(hash(authKey), hash(key))) {
    next();
    return;
  } else {
    logger("requested one failed authentication")
    res.status(403).json({ error: "forbidden" });
    return;
  }
}

function uploadHandler(req, res, next) {
  if (!("data" in req.body && "extension" in req.body)) {
    res.status(400).json({ error: "missing body arguments" });
    return;
  }
  const { data, extension } = req.body;
  const fileName = file.saveFile(data, extension);
  logger("requested one sucessful authentication");
  res.status(200).json({
    status: "success",
    url: `${config.dns}:${config.port}/${fileName}`,
  });
}

app.post(
  "/upload",
  uploadLimiter,
  express.json({ limit: config.fileLimit }),
  authenticate,
  uploadHandler,
);

app.listen(config.port, () => {
  file.init();
  console.log(`file-uprouter listening on port ${config.port}`);
  console.log(`The auth-key: ${authKey}`);
});
