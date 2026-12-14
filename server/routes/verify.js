import express from "express";
import Ticket from "../models/Ticket.js";
import Fine from "../models/Fine.js";
import { auth } from "../middleware/auth.js";
import { signPayload } from "./tickets.js";

const router = express.Router();

// Inspector verifies QR payload
router.post("/scan", auth("inspector"), async (req, res) => {
  try {
    const { qrPayload } = req.body;
    if (!qrPayload) return res.status(400).json({ message: "Missing qrPayload" });

    let data;
    try { data = JSON.parse(qrPayload); } catch { return res.status(400).json({ message: "Invalid QR" }); }

    // Verify HMAC signature before touching the database
    const expectedSig = signPayload({
      ticketId: data.ticketId,
      passengerId: data.passengerId,
      route: data.route,
      validTill: data.validTill,
    });
    if (data.sig !== expectedSig) {
      return res.json({ valid: false, reason: "QR signature invalid — ticket may be forged" });
    }

    const ticket = await Ticket.findById(data.ticketId);
    if (!ticket) return res.status(404).json({ valid: false, reason: "Ticket not found" });

    if (ticket.status !== "valid") return res.json({ valid: false, reason: `Ticket is ${ticket.status}` });

    if (new Date() > ticket.validTill) {
      ticket.status = "expired";
      await ticket.save();
      return res.json({ valid: false, reason: "Ticket has expired" });
    }

    // Single-use: mark as used
    ticket.status = "used";
    await ticket.save();

    res.json({ valid: true, ticket });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Inspector issues a fine
router.post("/fine", auth("inspector"), async (req, res) => {
  try {
    const { passengerEmail, amount = 500, reason = "Ticketless travel", ticketId } = req.body;
    if (!passengerEmail && !ticketId) {
      return res.status(400).json({ message: "Provide passengerEmail or ticketId" });
    }

    const fine = await Fine.create({
      inspector: req.user.id,
      passengerEmail: passengerEmail || "unknown@noemail",
      amount,
      reason,
      ticketId,
    });
    res.json({ fine });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;
