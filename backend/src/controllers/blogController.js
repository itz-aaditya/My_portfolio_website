import asyncHandler from "../utils/asyncHandler.js";
import Blog from "../models/Blog.js";
import { logActivity } from "../utils/activityLog.js";
import { sanitizeBlogHtml } from "../utils/html.js";

// GET /api/blogs — public
export const listBlogs = asyncHandler(async (req, res) => {
  const blogs = await Blog.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: blogs.length, blogs });
});

// GET /api/blogs/:slug — public
export const getBlogBySlug = asyncHandler(async (req, res) => {
  const blog = await Blog.findOne({ slug: req.params.slug });
  if (!blog) {
    res.status(404);
    throw new Error("Blog not found");
  }
  // Also cleaned on the way out, so posts saved before write-time sanitizing
  // existed can never deliver script to a reader (or a logged-in superadmin).
  blog.content = sanitizeBlogHtml(blog.content);
  res.status(200).json({ success: true, blog });
});

// POST /api/blogs — permission: blogs
export const createBlog = asyncHandler(async (req, res) => {
  const { title, content, coverImage } = req.body;

  if (!title || !content) {
    res.status(400);
    throw new Error("title and content are required");
  }

  const blog = await Blog.create({
    title,
    content: sanitizeBlogHtml(content),
    coverImage: coverImage || "",
  });

  await logActivity({
    user: req.user,
    action: "create",
    resource: "blog",
    summary: `Published blog post "${blog.title}"`,
  });

  res.status(201).json({ success: true, blog });
});

// PUT /api/blogs/:id — permission: blogs
export const updateBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog) {
    res.status(404);
    throw new Error("Blog not found");
  }

  const { title, content, coverImage, slug } = req.body;
  if (title !== undefined) blog.title = title;
  if (content !== undefined) blog.content = sanitizeBlogHtml(content);
  if (coverImage !== undefined) blog.coverImage = coverImage;
  if (slug !== undefined) blog.slug = slug;

  await blog.save();

  await logActivity({
    user: req.user,
    action: "update",
    resource: "blog",
    summary: `Updated blog post "${blog.title}"`,
  });

  res.status(200).json({ success: true, blog });
});

// DELETE /api/blogs/:id — permission: blogs
export const deleteBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog) {
    res.status(404);
    throw new Error("Blog not found");
  }

  await blog.deleteOne();

  await logActivity({
    user: req.user,
    action: "delete",
    resource: "blog",
    summary: `Deleted blog post "${blog.title}"`,
  });

  res.status(200).json({ success: true, message: "Blog deleted" });
});
