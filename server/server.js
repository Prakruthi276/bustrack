import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import ticketRoutes from "./routes/tickets.js";
import verifyRoutes from "./routes/verify.js";
import adminRoutes from "./routes/admin.js";
import finesRoutes from "./routes/fines.js";

const app = express();
app.use(express.json({ limit: "1mb" }));

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "*",
  credentials: false
}));

app.get("/", (_req, res) => res.send("Smart Bus Server OK"));
app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/verify", verifyRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/fines", finesRoutes);

const PORT = process.env.PORT || 5000;
console.log("✅ Loaded MONGO_URI:", process.env.MONGO_URI);

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on ${PORT}`));
});
