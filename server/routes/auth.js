import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

const sign = (user) =>
  jwt.sign({ id: user._id, role: user.role, name: user.name, email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" });

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    // Role is always passenger for self-registration. Admins/inspectors must be seeded.
    const role = "passenger";
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already registered" });
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash, role });
    res.json({ token: sign(user), user: { id: user._id, name, email, role } });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: "Invalid credentials" });
    res.json({ token: sign(user), user: { id: user._id, name: user.name, email, role: user.role } });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// quick seeding for inspector/admin if needed
router.post("/seed-admin", async (req, res) => {
  try {
    const { name="Admin", email="admin@bus.com", password="admin123", role="admin" } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.json({ message: "Admin exists" });
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash, role });
    res.json({ token: sign(user), user: { id: user._id, name, email, role } });
  } catch(e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;
