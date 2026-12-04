import mongoose from "mongoose";

export const PUBLICATION_TYPES = ["journal-article", "conference-paper", "book-chapter", "preprint", "thesis", "other"];
export const PUBLICATION_STATUSES = ["published", "online-first", "in-press", "under-review"];

const httpUrl = {
  validator: (v) => !v || /^https?:\/\//i.test(v),
  message: "Paper link must start with http:// or https://",
};

// Research papers and other publications. `featured` ones also show a
// "Published researcher" badge in the About section.
const publicationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    authors: {
      type: [String], // in the order printed on the paper
      validate: {
        validator: (list) => Array.isArray(list) && list.some((a) => a && a.trim()),
        message: "At least one author is required",
      },
    },
    venue: {
      type: String,
      default: "",
      trim: true, // journal or conference name, e.g. "OPSEARCH"
    },
    publisher: {
      type: String,
      default: "",
      trim: true,
    },
    pubType: {
      type: String,
      enum: { values: PUBLICATION_TYPES, message: `Type must be one of: ${PUBLICATION_TYPES.join(", ")}` },
      default: "journal-article",
    },
    status: {
      type: String,
      enum: { values: PUBLICATION_STATUSES, message: `Status must be one of: ${PUBLICATION_STATUSES.join(", ")}` },
      default: "published",
    },
    publishedDate: {
      type: Date,
      default: null,
    },
    volume: { type: String, default: "", trim: true },
    issue: { type: String, default: "", trim: true },
    pages: { type: String, default: "", trim: true },
    doi: {
      type: String,
      default: "",
      trim: true,
      lowercase: true, // DOIs are case-insensitive; stored bare, e.g. "10.1007/s12597-026-01293-w"
    },
    url: {
      type: String,
      default: "",
      trim: true,
      validate: httpUrl,
    },
    summary: {
      type: String,
      default: "", // short description in your own words (not the publisher's abstract)
    },
    contribution: {
      type: String,
      default: "", // what you did on the paper
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Publication = mongoose.model("Publication", publicationSchema);

export default Publication;
