import mongoose from "mongoose";

// Singleton document controlling whether each public-facing content section
// is shown on the site. Defaults to everything visible.
const settingsSchema = new mongoose.Schema(
  {
    sections: {
      about: { type: Boolean, default: true },
      services: { type: Boolean, default: true },
      projects: { type: Boolean, default: true },
      gallery: { type: Boolean, default: true },
      blogs: { type: Boolean, default: true },
      testimonials: { type: Boolean, default: true },
      experience: { type: Boolean, default: true },
      credentials: { type: Boolean, default: true },
      publications: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export const SECTION_NAMES = ["about", "services", "projects", "gallery", "blogs", "testimonials", "experience", "credentials", "publications"];

const Settings = mongoose.model("Settings", settingsSchema);

export default Settings;
