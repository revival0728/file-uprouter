const express = require("express");
const crypto = require("node:crypto");
const sha256 = crypto.createHash("sha256");
const app = express();
const file = require("./file");
const config = require("./config");
const authKey = sha256.update(config.keySeed).digest("hex");

if (config.dns.length === 0) {
  console.log("dns is empty");
  process.exit(1);
}

if (config.keySeed.length === 0) {
  console.log("keySeed is empty");
  process.exit(1);
}

app.use(express.static("files"));
app.use(
  express.json({
    limit: "100mb",
  }),
);

app.post("/upload", function (req, res, next) {
  if (!("data" in req.body && "extension" in req.body && "key" in req.body)) {
    res.status(400).json({ error: "missing body arguments" });
    return;
  }
  const { data, extension, key } = req.body;
  if (key !== authKey) {
    res.status(403).json({ error: "forbidden" });
    return;
  }
  const fileName = file.saveFile(data, extension);
  res.status(200).json({
    status: "success",
    url: `${config.dns}:${config.port}/${fileName}`,
  });
});

app.listen(config.port, () => {
  file.init();
  console.log(`file-uprouter listening on port ${config.port}`);
  console.log(`The auth-key: ${authKey}`);
});
