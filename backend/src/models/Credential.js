import mongoose from "mongoose";

export const CREDENTIAL_KINDS = ["license", "certification"];

const httpUrl = {
  validator: (v) => !v || /^https?:\/\//i.test(v),
  message: "Verification URL must start with http:// or https://",
};

// Professional licenses (e.g. Nepal Engineering Council registration) and
// certifications. `featured` ones are also shown as a badge in the About section.
const credentialSchema = new mongoose.Schema(
  {
    kind: {
      type: String,
      enum: {
        values: CREDENTIAL_KINDS,
        message: `Kind must be one of: ${CREDENTIAL_KINDS.join(", ")}`,
      },
      default: "certification",
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true, // e.g. "Registered Engineer"
    },
    issuer: {
      type: String,
      required: [true, "Issuer is required"],
      trim: true, // e.g. "Nepal Engineering Council"
    },
    category: {
      type: String,
      default: "",
      trim: true, // e.g. discipline / category exactly as on the certificate
    },
    credentialId: {
      type: String,
      default: "",
      trim: true, // registration number or credential ID
    },
    issueDate: {
      type: Date,
      default: null,
    },
    expiryDate: {
      type: Date,
      default: null,
    },
    verifyUrl: {
      type: String,
      default: "",
      trim: true,
      validate: httpUrl,
    },
    image: {
      type: String,
      default: "", // issuer logo or badge — not a scan of the certificate itself
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

credentialSchema.pre("validate", function () {
  if (this.expiryDate && this.issueDate && this.expiryDate < this.issueDate) {
    this.invalidate("expiryDate", "Expiry date can't be before the issue date");
  }
});

const Credential = mongoose.model("Credential", credentialSchema);

export default Credential;
