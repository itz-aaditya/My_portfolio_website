import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

// One-off script: creates the first superadmin from env vars.
// Run with: npm run seed:admin
const run = async () => {
  const { SUPERADMIN_USERNAME, SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD } = process.env;

  if (!SUPERADMIN_USERNAME || !SUPERADMIN_EMAIL || !SUPERADMIN_PASSWORD) {
    console.error(
      "[seed] Set SUPERADMIN_USERNAME, SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD in .env before seeding"
    );
    process.exit(1);
  }

  await connectDB();

  const existing = await User.findOne({ role: "superadmin" });
  if (existing) {
    console.log(`[seed] A superadmin already exists: ${existing.email}`);
    await mongoose.connection.close();
    return;
  }

  const superadmin = await User.create({
    username: SUPERADMIN_USERNAME,
    email: SUPERADMIN_EMAIL.toLowerCase().trim(),
    password: SUPERADMIN_PASSWORD,
    role: "superadmin",
    permissions: [],
    isActive: true,
  });

  console.log(`[seed] Superadmin created: ${superadmin.email}`);
  await mongoose.connection.close();
};

run().catch((err) => {
  console.error("[seed] Failed:", err.message);
  process.exit(1);
});
