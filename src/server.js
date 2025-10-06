import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI;

(async () => {
  try {
    await connectDB(MONGO_URI);
    app.listen(PORT, () => {
      console.log(`🚀 Server rodando em http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Erro ao iniciar:", err);
    process.exit(1);
  }
})();
