import asyncHandler from "../utils/asyncHandler.js";
import Credential from "../models/Credential.js";
import { logActivity } from "../utils/activityLog.js";

// The admin form sends "" for an empty date input; store that as no date.
const dateOrNull = (v) => (v ? v : null);

// GET /api/credentials — public. Featured first, then most recently issued.
export const listCredentials = asyncHandler(async (req, res) => {
  const credentials = await Credential.find().sort({ featured: -1, issueDate: -1, createdAt: -1 });
  res.status(200).json({ success: true, count: credentials.length, credentials });
});

// POST /api/credentials — permission: credentials
export const createCredential = asyncHandler(async (req, res) => {
  const {
    kind, title, issuer, category, credentialId, issueDate, expiryDate, verifyUrl, image, featured,
  } = req.body;

  if (!title || !issuer) {
    res.status(400);
    throw new Error("title and issuer are required");
  }

  const credential = await Credential.create({
    kind: kind || undefined,
    title,
    issuer,
    category: category || "",
    credentialId: credentialId || "",
    issueDate: dateOrNull(issueDate),
    expiryDate: dateOrNull(expiryDate),
    verifyUrl: verifyUrl || "",
    image: image || "",
    featured: Boolean(featured),
  });

  await logActivity({
    user: req.user,
    action: "create",
    resource: "credential",
    summary: `Added ${credential.kind} "${credential.title}" (${credential.issuer})`,
  });

  res.status(201).json({ success: true, credential });
});

// PUT /api/credentials/:id — permission: credentials
export const updateCredential = asyncHandler(async (req, res) => {
  const credential = await Credential.findById(req.params.id);
  if (!credential) {
    res.status(404);
    throw new Error("Credential not found");
  }

  const {
    kind, title, issuer, category, credentialId, issueDate, expiryDate, verifyUrl, image, featured,
  } = req.body;

  if (kind !== undefined) credential.kind = kind;
  if (title !== undefined) credential.title = title;
  if (issuer !== undefined) credential.issuer = issuer;
  if (category !== undefined) credential.category = category;
  if (credentialId !== undefined) credential.credentialId = credentialId;
  if (issueDate !== undefined) credential.issueDate = dateOrNull(issueDate);
  if (expiryDate !== undefined) credential.expiryDate = dateOrNull(expiryDate);
  if (verifyUrl !== undefined) credential.verifyUrl = verifyUrl;
  if (image !== undefined) credential.image = image;
  if (featured !== undefined) credential.featured = Boolean(featured);

  await credential.save();

  await logActivity({
    user: req.user,
    action: "update",
    resource: "credential",
    summary: `Updated ${credential.kind} "${credential.title}" (${credential.issuer})`,
  });

  res.status(200).json({ success: true, credential });
});

// DELETE /api/credentials/:id — permission: credentials
export const deleteCredential = asyncHandler(async (req, res) => {
  const credential = await Credential.findById(req.params.id);
  if (!credential) {
    res.status(404);
    throw new Error("Credential not found");
  }

  await credential.deleteOne();

  await logActivity({
    user: req.user,
    action: "delete",
    resource: "credential",
    summary: `Deleted ${credential.kind} "${credential.title}" (${credential.issuer})`,
  });

  res.status(200).json({ success: true, message: "Credential deleted" });
});
