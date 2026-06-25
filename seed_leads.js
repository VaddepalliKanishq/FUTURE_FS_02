require("dotenv").config();
const mongoose = require("mongoose");
const Lead = require("./models/Lead");

const mockLeads = [
  {
    name: "Alice Smith",
    email: "alice.smith@example.com",
    phone: "+1-555-0198",
    source: "LinkedIn",
    status: "new",
    notes: ["Interested in enterprise plan", "Requested a demo call for next week"]
  },
  {
    name: "Bob Johnson",
    email: "bob.johnson@example.com",
    phone: "+1-555-0143",
    source: "Referral",
    status: "contacted",
    notes: ["Left a voicemail", "Sent introduction deck and pricing sheet"]
  },
  {
    name: "Charlie Brown",
    email: "charlie.brown@example.com",
    phone: "+1-555-0122",
    source: "Website Form",
    status: "converted",
    notes: ["Signed annual contract on 2026-06-20", "Onboarding scheduled"]
  },
  {
    name: "Diana Prince",
    email: "diana.prince@example.com",
    phone: "+1-555-0177",
    source: "Google Search",
    status: "new",
    notes: ["Requested price list for custom software services"]
  },
  {
    name: "Evan Wright",
    email: "evan.wright@example.com",
    phone: "+1-555-0155",
    source: "Cold Email",
    status: "contacted",
    notes: ["Replied to outbound campaign", "Meeting scheduled for next Tuesday at 10 AM"]
  },
  {
    name: "Fiona Gallagher",
    email: "fiona.g@example.com",
    phone: "+1-555-0166",
    source: "Referral",
    status: "new",
    notes: ["Referred by Lip Gallagher", "Wants to migrate legacy system to cloud backend"]
  }
];

async function seedDB() {
  try {
    console.log("Connecting to Database...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Database connected successfully.");

    console.log("Seeding leads...");
    const createdLeads = await Lead.insertMany(mockLeads);
    console.log(`Successfully added ${createdLeads.length} leads to the database!`);
  } catch (error) {
    console.error("Error seeding the database:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Database disconnected.");
  }
}

seedDB();
