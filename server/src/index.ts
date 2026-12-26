import express from "express";
import cookieParser from "cookie-parser";
import config from "./config.ts";
import authRoutes from "./auth/auth.routes.ts";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);

app.listen(config.port, "127.0.0.1", () => {
  console.log(`Server: http://127.0.0.1:${config.port}`);
});