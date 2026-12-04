import mongoose from "mongoose";

export const EMPLOYMENT_TYPES = [
  "internship",
  "full-time",
  "part-time",
  "contract",
  "freelance",
  "volunteer",
];

const httpUrl = {
  validator: (v) => !v || /^https?:\/\//i.test(v),
  message: "Organization URL must start with http:// or https://",
};

const experienceSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      required: [true, "Role is required"],
      trim: true, // e.g. "Software Engineering Intern"
    },
    organization: {
      type: String,
      required: [true, "Organization is required"],
      trim: true,
    },
    organizationUrl: {
      type: String,
      default: "",
      trim: true,
      validate: httpUrl,
    },
    logo: {
      type: String,
      default: "",
    },
    employmentType: {
      type: String,
      enum: {
        values: EMPLOYMENT_TYPES,
        message: `Employment type must be one of: ${EMPLOYMENT_TYPES.join(", ")}`,
      },
      default: "internship",
    },
    location: {
      type: String,
      default: "",
      trim: true, // e.g. "Kathmandu, Nepal" or "Remote"
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },
    endDate: {
      type: Date,
      default: null,
    },
    current: {
      type: Boolean,
      default: false, // "I currently work here" — shown as "Present"
    },
    highlights: {
      type: [String], // one bullet point per entry
      default: [],
    },
    techStack: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

experienceSchema.pre("validate", function () {
  if (this.current) this.endDate = null;
  if (this.endDate && this.startDate && this.endDate < this.startDate) {
    this.invalidate("endDate", "End date can't be before the start date");
  }
});

const Experience = mongoose.model("Experience", experienceSchema);

export default Experience;
