import asyncHandler from "../utils/asyncHandler.js";
import Gallery from "../models/Gallery.js";
import { logActivity } from "../utils/activityLog.js";

// GET /api/gallery — public. Optional ?category= filter.
export const listGallery = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;

  const gallery = await Gallery.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: gallery.length, gallery });
});

// POST /api/gallery — permission: gallery
export const createGalleryItem = asyncHandler(async (req, res) => {
  const { title, imageUrl, category } = req.body;

  if (!title || !imageUrl) {
    res.status(400);
    throw new Error("title and imageUrl are required");
  }

  const item = await Gallery.create({
    title,
    imageUrl,
    category: category || "general",
  });

  await logActivity({
    user: req.user,
    action: "create",
    resource: "gallery",
    summary: `Added gallery item "${item.title}"`,
  });

  res.status(201).json({ success: true, item });
});

// DELETE /api/gallery/:id — permission: gallery
export const deleteGalleryItem = asyncHandler(async (req, res) => {
  const item = await Gallery.findById(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error("Gallery item not found");
  }

  await item.deleteOne();

  await logActivity({
    user: req.user,
    action: "delete",
    resource: "gallery",
    summary: `Deleted gallery item "${item.title}"`,
  });

  res.status(200).json({ success: true, message: "Gallery item deleted" });
});
