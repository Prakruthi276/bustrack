import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    passenger: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    route: { type: String, required: true },
    price: { type: Number, required: true },
    validTill: { type: Date, required: true },
    status: { type: String, enum: ["valid", "expired", "used", "invalidated"], default: "valid" },
    qrPayload: { type: String, required: true }, // JSON string used in QR
  },
  { timestamps: true }
);

export default mongoose.model("Ticket", ticketSchema);
