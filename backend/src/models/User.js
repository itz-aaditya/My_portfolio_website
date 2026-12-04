import mongoose from "mongoose";
import bcrypt from "bcryptjs";

export const PERMISSIONS = [
  "blogs",
  "services",
  "projects",
  "gallery",
  "about",
  "testimonials",
  "contacts",
  "experience",
  "credentials",
  "publications",
];

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [30, "Username cannot exceed 30 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // never returned by default queries
    },
    role: {
      type: String,
      enum: ["superadmin", "admin"],
      default: "admin",
    },
    permissions: {
      type: [String],
      enum: PERMISSIONS,
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Set whenever the password changes; any JWT issued before this moment is
    // rejected by `protect`, so a reset signs out every existing session.
    passwordChangedAt: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true }
);

// Hash the password whenever it is set or changed.
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  // Not on first creation — there are no earlier sessions to revoke. Backdated
  // one second because JWT `iat` has whole-second precision, so a token issued
  // right after this save still counts as newer.
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);
});

// True if the password changed after a token with this `iat` (seconds) was issued.
userSchema.methods.changedPasswordAfter = function (tokenIssuedAt) {
  if (!this.passwordChangedAt) return false;
  return tokenIssuedAt < Math.floor(this.passwordChangedAt.getTime() / 1000);
};

// Compare a plain-text candidate against the stored hash.
userSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// A superadmin implicitly holds every permission.
userSchema.methods.hasPermission = function (permission) {
  if (this.role === "superadmin") return true;
  return this.permissions.includes(permission);
};

const User = mongoose.model("User", userSchema);

export default User;
