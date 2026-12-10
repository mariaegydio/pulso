import express from "express";
import authRoutes from "./routes/auth.routes.js";

const app = express();

app.use(express.json({ limit: "10kb" }));

app.use("/api/auth", authRoutes);

export default app;
