import asyncHandler from "../utils/asyncHandler.js";
import Service from "../models/Service.js";
import { logActivity } from "../utils/activityLog.js";

// GET /api/services — public
export const listServices = asyncHandler(async (req, res) => {
  const services = await Service.find().sort({ createdAt: 1 });
  res.status(200).json({ success: true, count: services.length, services });
});

// POST /api/services — permission: services
export const createService = asyncHandler(async (req, res) => {
  const { title, description, icon, tags, image } = req.body;

  if (!title || !description) {
    res.status(400);
    throw new Error("title and description are required");
  }

  if (tags !== undefined && !Array.isArray(tags)) {
    res.status(400);
    throw new Error("tags must be an array of strings");
  }

  const service = await Service.create({
    title,
    description,
    icon: icon || "",
    tags: tags || [],
    image: image || "",
  });

  await logActivity({
    user: req.user,
    action: "create",
    resource: "service",
    summary: `Created service "${service.title}"`,
  });

  res.status(201).json({ success: true, service });
});

// PUT /api/services/:id — permission: services
export const updateService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    res.status(404);
    throw new Error("Service not found");
  }

  const { title, description, icon, tags, image } = req.body;

  if (tags !== undefined && !Array.isArray(tags)) {
    res.status(400);
    throw new Error("tags must be an array of strings");
  }

  if (title !== undefined) service.title = title;
  if (description !== undefined) service.description = description;
  if (icon !== undefined) service.icon = icon;
  if (tags !== undefined) service.tags = tags;
  if (image !== undefined) service.image = image;

  await service.save();

  await logActivity({
    user: req.user,
    action: "update",
    resource: "service",
    summary: `Updated service "${service.title}"`,
  });

  res.status(200).json({ success: true, service });
});

// DELETE /api/services/:id — permission: services
export const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    res.status(404);
    throw new Error("Service not found");
  }

  await service.deleteOne();

  await logActivity({
    user: req.user,
    action: "delete",
    resource: "service",
    summary: `Deleted service "${service.title}"`,
  });

  res.status(200).json({ success: true, message: "Service deleted" });
});
