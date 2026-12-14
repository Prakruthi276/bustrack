import express from "express";
import QRCode from "qrcode";
import crypto from "crypto";
import Ticket from "../models/Ticket.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

// Predefined routes — single source of truth used by both server and exposed to client
export const BUS_ROUTES = [
  { id: "A1", name: "A1 — City Center to Airport", price: 50 },
  { id: "B2", name: "B2 — Railway Station to Bus Stand", price: 20 },
  { id: "C3", name: "C3 — Market to University", price: 15 },
  { id: "D4", name: "D4 — Hospital to Tech Park", price: 25 },
  { id: "E5", name: "E5 — Old Town to New Town", price: 30 },
];

// Public endpoint — client fetches this to populate the dropdown
router.get("/routes", (req, res) => {
  res.json({ routes: BUS_ROUTES });
});

// HMAC helper — signs ticketId + passengerId + route + validTill
const signPayload = ({ ticketId, passengerId, route, validTill }) => {
  const data = `${ticketId}:${passengerId}:${route}:${validTill}`;
  return crypto.createHmac("sha256", process.env.JWT_SECRET).update(data).digest("hex");
};

// Export so verify.js can reuse
export { signPayload };

// Passenger buys a ticket
router.post("/buy", auth("passenger"), async (req, res) => {
  try {
    const { routeId } = req.body;

    const busRoute = BUS_ROUTES.find((r) => r.id === routeId);
    if (!busRoute) {
      return res.status(400).json({ message: `Invalid route. Valid routes: ${BUS_ROUTES.map((r) => r.id).join(", ")}` });
    }

    const validMinutes = 120;
    const validTill = new Date(Date.now() + validMinutes * 60 * 1000);

    // Create ticket first to get the real _id
    const temp = await Ticket.create({
      passenger: req.user.id,
      route: busRoute.id,
      price: busRoute.price,
      validTill,
      status: "valid",
      qrPayload: "pending",
    });

    // Build payload with HMAC signature using the real ticketId
    const payloadObj = {
      ticketId: temp._id.toString(),
      passengerId: req.user.id,
      route: busRoute.id,
      validTill: validTill.toISOString(),
    };
    payloadObj.sig = signPayload(payloadObj);

    const qrPayloadStr = JSON.stringify(payloadObj);
    temp.qrPayload = qrPayloadStr;
    await temp.save();

    const dataUrl = await QRCode.toDataURL(qrPayloadStr);
    res.json({ ticket: temp, qrDataUrl: dataUrl });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Passenger's own tickets
router.get("/mine", auth("passenger"), async (req, res) => {
  try {
    const tickets = await Ticket.find({ passenger: req.user.id }).sort({ createdAt: -1 });
    res.json({ tickets });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;
