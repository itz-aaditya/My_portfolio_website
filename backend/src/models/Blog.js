import mongoose from "mongoose";

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    content: {
      type: String, // rich-text / HTML from the admin editor
      required: [true, "Content is required"],
    },
    coverImage: {
      type: String,
      default: "",
    },
  },
  { timestamps: true } // provides createdAt + updatedAt
);

// Derive the slug from the title whenever the title changes and no slug was supplied.
blogSchema.pre("validate", function () {
  if (this.title && (!this.slug || this.isModified("title"))) {
    this.slug = this.title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }
});

const Blog = mongoose.model("Blog", blogSchema);

export default Blog;
