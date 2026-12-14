import express from "express";
import Fine from "../models/Fine.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

// Passenger views fines issued against their email
router.get("/mine", auth("passenger"), async (req, res) => {
  try {
    const fines = await Fine.find({ passengerEmail: req.user.email })
      .sort({ createdAt: -1 })
      .populate("inspector", "name email")
      .populate("ticketId", "route validTill");
    res.json({ fines });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;
