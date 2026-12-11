import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectMongo } from "./config/db.js";
import { connectRedis } from "./config/redis.js";
import employeesRouter from "./routes/employees.js";
import resourcesRouter from "./routes/resources.js";
import aiRouter from "./routes/ai.js";
import healthRouter from "./routes/health.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({limit:"2mb"}));

app.use("/api/health", healthRouter);
app.use("/api/employees", employeesRouter);
app.use("/api/resources", resourcesRouter);
app.use("/api/ai", aiRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({error:"Internal server error"});
});

const port = process.env.PORT || 5000;

await connectMongo();
await connectRedis();

app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
