import express from "express";
import { auth } from "../middleware/auth.js";
import Ticket from "../models/Ticket.js";
import Fine from "../models/Fine.js";

const router = express.Router();

router.get("/analytics/summary", auth("admin"), async (_req, res) => {
  const [ticketsTotal, finesTotal, validCount, usedCount, expiredCount] = await Promise.all([
    Ticket.aggregate([{ $group: { _id: null, revenue: { $sum: "$price" }, count: { $sum: 1 } } }]),
    Fine.aggregate([{ $group: { _id: null, fines: { $sum: "$amount" }, count: { $sum: 1 } } }]),
    Ticket.countDocuments({ status: "valid" }),
    Ticket.countDocuments({ status: "used" }),
    Ticket.countDocuments({ status: "expired" }),
  ]);

  res.json({
    tickets: ticketsTotal[0] || { revenue: 0, count: 0 },
    fines: finesTotal[0] || { fines: 0, count: 0 },
    statusBreakdown: { valid: validCount, used: usedCount, expired: expiredCount }
  });
});

export default router;
