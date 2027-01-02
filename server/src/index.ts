import express from "express";
import path from "node:path";
import cookieParser from "cookie-parser";
import config from "./config.ts";
import authRoutes from "./auth/auth.routes.ts";
import notesRoutes from "./notes/notes.routes.ts";
import { corsPolicy, rejectOtherOrigins, securityHeaders } from "./middleware/security.ts";
import { apiNotFound, errorHandler } from "./middleware/errorHandler.ts";

const clientDist = path.resolve(import.meta.dirname, "../../client/dist");

const app = express();

app.use(securityHeaders); // First, so every response gets the headers, even errors.
app.use(rejectOtherOrigins);
app.use(corsPolicy);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api", apiNotFound);

app.use(express.static(clientDist));

app.use(errorHandler);

app.listen(config.port, "127.0.0.1", () => {
  console.log(`Server: http://127.0.0.1:${config.port}`);
});