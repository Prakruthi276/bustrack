import mongoose from "mongoose";

const fineSchema = new mongoose.Schema(
  {
    inspector: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    passengerEmail: { type: String, required: true }, // capture if no account
    reason: { type: String, default: "Ticketless travel" },
    amount: { type: Number, default: 500 }, // example
    ticketId: { type: mongoose.Schema.Types.ObjectId, ref: "Ticket" }, // optional if ticket invalid
  },
  { timestamps: true }
);

export default mongoose.model("Fine", fineSchema);
