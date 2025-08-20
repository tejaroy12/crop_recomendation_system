import bodyParser from "body-parser";
import { spawn } from "child_process";
import cors from "cors"; // ✅ Import cors
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 5000;

app.use(cors()); // ✅ Enable CORS
app.use(bodyParser.json());

// Fix for __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.post("/predict", (req, res) => {
  const { N, P, K, temperature, humidity, ph, rainfall } = req.body;

  const pythonProcess = spawn("python", [
    path.join(__dirname, "../ml_model/predict.py"),
    N, P, K, temperature, humidity, ph, rainfall
  ]);

  let result = "";

  pythonProcess.stdout.on("data", (data) => {
    result += data.toString();
  });

  pythonProcess.stderr.on("data", (data) => {
    console.error(`stderr: ${data}`);
  });

  pythonProcess.on("close", (code) => {
    if (code !== 0) {
      return res.status(500).json({ error: "Python script failed" });
    }
    res.json({ prediction: result.trim() });
  });
});

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
