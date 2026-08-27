import asyncHandler from "../utils/asyncHandler.js";
import Testimonial from "../models/Testimonial.js";
import { logActivity } from "../utils/activityLog.js";

// GET /api/testimonials — public
export const listTestimonials = asyncHandler(async (req, res) => {
  const testimonials = await Testimonial.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: testimonials.length, testimonials });
});

// POST /api/testimonials — permission: testimonials
export const createTestimonial = asyncHandler(async (req, res) => {
  const { name, role, quote, avatar, rating } = req.body;

  if (!name || !quote) {
    res.status(400);
    throw new Error("name and quote are required");
  }

  if (rating !== undefined && (rating < 1 || rating > 5)) {
    res.status(400);
    throw new Error("rating must be between 1 and 5");
  }

  const testimonial = await Testimonial.create({
    name,
    role: role || "",
    quote,
    avatar: avatar || "",
    rating: rating || 5,
  });

  await logActivity({
    user: req.user,
    action: "create",
    resource: "testimonial",
    summary: `Added testimonial from "${testimonial.name}"`,
  });

  res.status(201).json({ success: true, testimonial });
});

// PUT /api/testimonials/:id — permission: testimonials
export const updateTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.findById(req.params.id);
  if (!testimonial) {
    res.status(404);
    throw new Error("Testimonial not found");
  }

  const { name, role, quote, avatar, rating } = req.body;

  if (rating !== undefined && (rating < 1 || rating > 5)) {
    res.status(400);
    throw new Error("rating must be between 1 and 5");
  }

  if (name !== undefined) testimonial.name = name;
  if (role !== undefined) testimonial.role = role;
  if (quote !== undefined) testimonial.quote = quote;
  if (avatar !== undefined) testimonial.avatar = avatar;
  if (rating !== undefined) testimonial.rating = rating;

  await testimonial.save();

  await logActivity({
    user: req.user,
    action: "update",
    resource: "testimonial",
    summary: `Updated testimonial from "${testimonial.name}"`,
  });

  res.status(200).json({ success: true, testimonial });
});

// DELETE /api/testimonials/:id — permission: testimonials
export const deleteTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.findById(req.params.id);
  if (!testimonial) {
    res.status(404);
    throw new Error("Testimonial not found");
  }

  await testimonial.deleteOne();

  await logActivity({
    user: req.user,
    action: "delete",
    resource: "testimonial",
    summary: `Deleted testimonial from "${testimonial.name}"`,
  });

  res.status(200).json({ success: true, message: "Testimonial deleted" });
});
