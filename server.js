require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Lead = require("./models/Lead");
const User = require("./models/User");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "leadflow-secret";
const TOKEN_EXPIRES_IN = "8h";
const ALLOWED_ADMIN_IDS = new Set(["1001", "1002", "1003", "1004", "1005", "1006", "1007", "1008", "1009", "1010"]);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

function authMiddleware(req, res, next) {
  const token = req.headers["x-auth-token"] || (req.headers.authorization && req.headers.authorization.split(" ")[1]);
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ error: "Unauthorized" });
  }
}

app.post("/api/register", async (req, res) => {
  const { name, email, password, adminId } = req.body;
  if (!name || !email || !password || !adminId) return res.status(400).json({ error: "Name, email, password and admin ID are required" });
  if (!ALLOWED_ADMIN_IDS.has(String(adminId).trim())) return res.status(403).json({ error: "Admin ID is not authorized" });
  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) return res.status(409).json({ error: "User already exists" });
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = new User({ name: name.trim(), email: email.toLowerCase().trim(), password: hashedPassword });
  await user.save();
  const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: TOKEN_EXPIRES_IN });
  res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: "Invalid credentials" });
  const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: TOKEN_EXPIRES_IN });
  res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
});

app.use("/api/leads", authMiddleware);

// GET ALL LEADS
app.get("/api/leads", async (req, res) => {
  const leads = await Lead.find();
  res.json(leads);
});


// ADD LEAD
app.post("/api/leads", async (req, res) => {

  const lead = new Lead({
    name: req.body.name,
    email: req.body.email,
    source: req.body.source,
    status: req.body.status,
    notes: req.body.notes
  });

  await lead.save();

  res.json(lead);
});


// UPDATE LEAD
app.put("/api/leads/:id", async (req, res) => {

  const updated = await Lead.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  res.json(updated);
});


// DELETE LEAD
app.delete("/api/leads/:id", async (req, res) => {

  await Lead.findByIdAndDelete(req.params.id);

  res.json({
    message: "Lead Deleted"
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});