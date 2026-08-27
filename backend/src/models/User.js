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
  },
  { timestamps: true }
);

// Hash the password whenever it is set or changed.
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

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
