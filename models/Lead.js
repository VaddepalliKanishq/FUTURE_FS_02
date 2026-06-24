const mongoose = require("mongoose");

const LeadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, default: "" },
  source: { type: String, default: "Contact Form" },
  status: {
    type: String,
    enum: ["new", "contacted", "converted"],
    default: "new",
  },
  notes: { type: [String], default: [] },
}, { timestamps: true });

module.exports = mongoose.model("Lead", LeadSchema);
