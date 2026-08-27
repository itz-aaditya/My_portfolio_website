import asyncHandler from "../utils/asyncHandler.js";
import Project from "../models/Project.js";
import { logActivity } from "../utils/activityLog.js";

// GET /api/projects — public
export const listProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find().sort({ featured: -1, createdAt: -1 });
  res.status(200).json({ success: true, count: projects.length, projects });
});

// POST /api/projects — permission: projects
export const createProject = asyncHandler(async (req, res) => {
  const { title, description, image, techStack, liveUrl, githubUrl, featured } = req.body;

  if (!title || !description) {
    res.status(400);
    throw new Error("title and description are required");
  }

  if (techStack !== undefined && !Array.isArray(techStack)) {
    res.status(400);
    throw new Error("techStack must be an array of strings");
  }

  const project = await Project.create({
    title,
    description,
    image: image || "",
    techStack: techStack || [],
    liveUrl: liveUrl || "",
    githubUrl: githubUrl || "",
    featured: Boolean(featured),
  });

  await logActivity({
    user: req.user,
    action: "create",
    resource: "project",
    summary: `Created project "${project.title}"`,
  });

  res.status(201).json({ success: true, project });
});

// PUT /api/projects/:id — permission: projects
export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error("Project not found");
  }

  const { title, description, image, techStack, liveUrl, githubUrl, featured } = req.body;

  if (techStack !== undefined && !Array.isArray(techStack)) {
    res.status(400);
    throw new Error("techStack must be an array of strings");
  }

  if (title !== undefined) project.title = title;
  if (description !== undefined) project.description = description;
  if (image !== undefined) project.image = image;
  if (techStack !== undefined) project.techStack = techStack;
  if (liveUrl !== undefined) project.liveUrl = liveUrl;
  if (githubUrl !== undefined) project.githubUrl = githubUrl;
  if (featured !== undefined) project.featured = Boolean(featured);

  await project.save();

  await logActivity({
    user: req.user,
    action: "update",
    resource: "project",
    summary: `Updated project "${project.title}"`,
  });

  res.status(200).json({ success: true, project });
});

// DELETE /api/projects/:id — permission: projects
export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error("Project not found");
  }

  await project.deleteOne();

  await logActivity({
    user: req.user,
    action: "delete",
    resource: "project",
    summary: `Deleted project "${project.title}"`,
  });

  res.status(200).json({ success: true, message: "Project deleted" });
});
