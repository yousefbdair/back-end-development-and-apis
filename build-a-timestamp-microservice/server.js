import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors({ optionsSuccessStatus: 200 }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  const file = path.join(__dirname, "views", "index.html");
  if (fs.existsSync(file)) return res.sendFile(file);
  res.send("Timestamp Microservice");
});

function respond(res, date) {
  if (isNaN(date.getTime())) {
    return res.json({ error: "Invalid Date" });
  }
  res.json({ unix: date.getTime(), utc: date.toUTCString() });
}

// بدون باراميتر → الوقت الحالي
app.get("/api", (req, res) => respond(res, new Date()));

// مع باراميتر
app.get("/api/:date", (req, res) => {
  const { date } = req.params;
  const parsed = /^-?\d+$/.test(date)
    ? new Date(parseInt(date, 10))
    : new Date(date);
  respond(res, parsed);
});

const port = process.env.PORT || 8000;
app.listen(port, () => console.log("Server is running on port " + port));
