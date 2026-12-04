import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import User from "../src/models/User.js";

// One-off: resets the existing superadmin's password to SUPERADMIN_PASSWORD
// from .env. Run with: node scripts/set-superadmin-password.js
const pw = process.env.SUPERADMIN_PASSWORD;

if (!pw || pw.length < 8) {
  console.error("[reset] Set a strong SUPERADMIN_PASSWORD (>=8 chars) in .env first");
  process.exit(1);
}

await connectDB();

const admin = await User.findOne({ role: "superadmin" }).select("+password");
if (!admin) {
  console.error("[reset] No superadmin found");
  process.exit(1);
}

admin.password = pw; // pre-save hook re-hashes it
await admin.save();

console.log(`[reset] Password updated for ${admin.email}`);
await mongoose.connection.close();
