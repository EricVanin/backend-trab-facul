import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import authRoutes from "./routes/authRoutes.js";
import deliveryRoutes from "./routes/deliveryRoutes.js";
import { notFound, errorHandler } from "./middlewares/error.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/", (req, res) => res.json({ ok: true, name: "contata-mvc" }));

app.use("/api/auth", authRoutes);
app.use("/api/deliveries", deliveryRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
