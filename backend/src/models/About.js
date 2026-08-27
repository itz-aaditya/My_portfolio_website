import mongoose from "mongoose";

const statSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const infoCardSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    icon: { type: String, default: "", trim: true }, // lucide-react icon name
  },
  { _id: false }
);

const aboutSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    bio: {
      type: String,
      required: [true, "Bio is required"],
    },
    profileImage: {
      type: String,
      default: "",
    },
    tags: {
      type: [String],
      default: [],
    },
    infoCards: {
      type: [infoCardSchema],
      default: [],
    },
    resumeUrl: {
      type: String,
      default: "",
      trim: true,
    },
    socialLinks: {
      facebook: { type: String, default: "", trim: true },
      linkedin: { type: String, default: "", trim: true },
      twitter: { type: String, default: "", trim: true },
      github: { type: String, default: "", trim: true },
      instagram: { type: String, default: "", trim: true },
      youtube: { type: String, default: "", trim: true },
    },
    stats: {
      type: [statSchema],
      default: [],
    },
  },
  { timestamps: true }
);

const About = mongoose.model("About", aboutSchema);

export default About;
