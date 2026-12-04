import asyncHandler from "../utils/asyncHandler.js";
import Experience from "../models/Experience.js";
import { logActivity } from "../utils/activityLog.js";

const isStringArray = (v) => Array.isArray(v) && v.every((s) => typeof s === "string");
const cleanList = (list) => list.map((s) => s.trim()).filter(Boolean);
// The admin form sends "" for an empty date input; store that as no date.
const dateOrNull = (v) => (v ? v : null);

const validateArrays = (res, { highlights, techStack }) => {
  if (highlights !== undefined && !isStringArray(highlights)) {
    res.status(400);
    throw new Error("highlights must be an array of strings");
  }
  if (techStack !== undefined && !isStringArray(techStack)) {
    res.status(400);
    throw new Error("techStack must be an array of strings");
  }
};

// GET /api/experience — public. Current roles first, then most recent first.
export const listExperience = asyncHandler(async (req, res) => {
  const experience = await Experience.find().sort({ current: -1, startDate: -1, createdAt: -1 });
  res.status(200).json({ success: true, count: experience.length, experience });
});

// POST /api/experience — permission: experience
export const createExperience = asyncHandler(async (req, res) => {
  const {
    role, organization, organizationUrl, logo, employmentType, location,
    startDate, endDate, current, highlights, techStack,
  } = req.body;

  if (!role || !organization || !startDate) {
    res.status(400);
    throw new Error("role, organization and startDate are required");
  }
  validateArrays(res, { highlights, techStack });

  const item = await Experience.create({
    role,
    organization,
    organizationUrl: organizationUrl || "",
    logo: logo || "",
    employmentType: employmentType || undefined,
    location: location || "",
    startDate,
    endDate: dateOrNull(endDate),
    current: Boolean(current),
    highlights: cleanList(highlights || []),
    techStack: cleanList(techStack || []),
  });

  await logActivity({
    user: req.user,
    action: "create",
    resource: "experience",
    summary: `Added experience "${item.role}" at ${item.organization}`,
  });

  res.status(201).json({ success: true, item });
});

// PUT /api/experience/:id — permission: experience
export const updateExperience = asyncHandler(async (req, res) => {
  const item = await Experience.findById(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error("Experience entry not found");
  }

  const {
    role, organization, organizationUrl, logo, employmentType, location,
    startDate, endDate, current, highlights, techStack,
  } = req.body;
  validateArrays(res, { highlights, techStack });

  if (role !== undefined) item.role = role;
  if (organization !== undefined) item.organization = organization;
  if (organizationUrl !== undefined) item.organizationUrl = organizationUrl;
  if (logo !== undefined) item.logo = logo;
  if (employmentType !== undefined) item.employmentType = employmentType;
  if (location !== undefined) item.location = location;
  if (startDate !== undefined) item.startDate = startDate;
  if (endDate !== undefined) item.endDate = dateOrNull(endDate);
  if (current !== undefined) item.current = Boolean(current);
  if (highlights !== undefined) item.highlights = cleanList(highlights);
  if (techStack !== undefined) item.techStack = cleanList(techStack);

  await item.save();

  await logActivity({
    user: req.user,
    action: "update",
    resource: "experience",
    summary: `Updated experience "${item.role}" at ${item.organization}`,
  });

  res.status(200).json({ success: true, item });
});

// DELETE /api/experience/:id — permission: experience
export const deleteExperience = asyncHandler(async (req, res) => {
  const item = await Experience.findById(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error("Experience entry not found");
  }

  await item.deleteOne();

  await logActivity({
    user: req.user,
    action: "delete",
    resource: "experience",
    summary: `Deleted experience "${item.role}" at ${item.organization}`,
  });

  res.status(200).json({ success: true, message: "Experience entry deleted" });
});
