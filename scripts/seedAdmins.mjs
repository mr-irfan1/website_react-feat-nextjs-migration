// Re-runnable script to provision/update Admin Panel accounts in MongoDB.
// Usage:
//   npm run seed:admins
//
// Make sure MONGODB_URI is set in .env before running.

import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("Error: MONGODB_URI environment variable is not set in .env");
  process.exit(1);
}

const UserSchema = new mongoose.Schema(
  {
    firebaseUid: { type: String },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    photoURL: { type: String, default: null },
    role: {
      type: String,
      enum: ["student", "rnd", "pr", "webops", "master_admin"],
      default: "student",
      required: true,
    },
    passwordHash: { type: String, default: null },
    provider: { type: String, default: "password" },
    lastLoginAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);

const ADMINS = [
  {
    email: "admin@example.com",
    password: "HX5m8V6X&5^iciTgPPhP",
    name: "RaSoR Web Ops",
    role: "master_admin",
  },
  {
    email: "rnd@example.com",
    password: "HX5m8V6X&5^iciTgPPhP",
    name: "RaSoR RnD",
    role: "rnd",
  },
  {
    email: "pr@example.com",
    password: "HX5m8V6X&5^iciTgPPhP",
    name: "RaSoR PR & Outreach",
    role: "pr",
  },
];

async function main() {
  await mongoose.connect(MONGODB_URI);

  for (const admin of ADMINS) {
    const email = admin.email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(admin.password, 12);

    const existing = await User.findOne({ email });
    if (existing) {
      existing.passwordHash = passwordHash;
      existing.name = admin.name;
      existing.role = admin.role;
      await existing.save();
      console.log(`Updated existing admin: ${email} (${admin.role})`);
    } else {
      await User.create({
        email,
        passwordHash,
        name: admin.name,
        role: admin.role,
        provider: "password",
      });
      console.log(`Created admin: ${email} (${admin.role})`);
    }
  }

  console.log("Admin seeding complete.");
  await mongoose.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error("Failed to seed admins:", err);
  process.exit(1);
});
