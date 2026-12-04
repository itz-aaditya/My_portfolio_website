import asyncHandler from "../utils/asyncHandler.js";
import Publication from "../models/Publication.js";
import { logActivity } from "../utils/activityLog.js";

const isStringArray = (v) => Array.isArray(v) && v.every((s) => typeof s === "string");
const cleanList = (list) => list.map((s) => s.trim()).filter(Boolean);
// The admin form sends "" for an empty date input; store that as no date.
const dateOrNull = (v) => (v ? v : null);

// Accepts "10.1007/xyz", "doi:10.1007/xyz" or "https://doi.org/10.1007/xyz";
// returns the bare lowercase DOI, or "" if it doesn't look like one.
export const normalizeDoi = (input = "") => {
  const bare = String(input)
    .trim()
    .replace(/^doi:\s*/i, "")
    .replace(/^https?:\/\/(dx\.)?doi\.org\//i, "")
    .toLowerCase();
  return /^10\.\d{4,9}\/\S+$/.test(bare) ? bare : "";
};

const FIELDS = [
  "title", "authors", "venue", "publisher", "pubType", "status", "publishedDate",
  "volume", "issue", "pages", "doi", "url", "summary", "contribution", "featured",
];

// Validates and normalizes a request body into model fields. Only keys that
// are present are returned, so it works for both create and partial update.
const readBody = (res, body) => {
  const out = {};
  for (const key of FIELDS) if (body[key] !== undefined) out[key] = body[key];

  if (out.authors !== undefined) {
    if (!isStringArray(out.authors)) {
      res.status(400);
      throw new Error("authors must be an array of strings");
    }
    out.authors = cleanList(out.authors);
  }
  if (out.doi !== undefined && out.doi !== "") {
    const doi = normalizeDoi(out.doi);
    if (!doi) {
      res.status(400);
      throw new Error("That doesn't look like a DOI (expected something like 10.1007/abc123)");
    }
    out.doi = doi;
  }
  if (out.publishedDate !== undefined) out.publishedDate = dateOrNull(out.publishedDate);
  if (out.featured !== undefined) out.featured = Boolean(out.featured);
  return out;
};

// GET /api/publications — public. Featured first, then newest.
export const listPublications = asyncHandler(async (req, res) => {
  const publications = await Publication.find().sort({ featured: -1, publishedDate: -1, createdAt: -1 });
  res.status(200).json({ success: true, count: publications.length, publications });
});

// POST /api/publications — permission: publications
export const createPublication = asyncHandler(async (req, res) => {
  const data = readBody(res, req.body);
  if (!data.title || !data.authors?.length) {
    res.status(400);
    throw new Error("title and at least one author are required");
  }

  const publication = await Publication.create(data);

  await logActivity({
    user: req.user,
    action: "create",
    resource: "publication",
    summary: `Added publication "${publication.title}"`,
  });

  res.status(201).json({ success: true, publication });
});

// PUT /api/publications/:id — permission: publications
export const updatePublication = asyncHandler(async (req, res) => {
  const publication = await Publication.findById(req.params.id);
  if (!publication) {
    res.status(404);
    throw new Error("Publication not found");
  }

  Object.assign(publication, readBody(res, req.body));
  await publication.save();

  await logActivity({
    user: req.user,
    action: "update",
    resource: "publication",
    summary: `Updated publication "${publication.title}"`,
  });

  res.status(200).json({ success: true, publication });
});

// DELETE /api/publications/:id — permission: publications
export const deletePublication = asyncHandler(async (req, res) => {
  const publication = await Publication.findById(req.params.id);
  if (!publication) {
    res.status(404);
    throw new Error("Publication not found");
  }

  await publication.deleteOne();

  await logActivity({
    user: req.user,
    action: "delete",
    resource: "publication",
    summary: `Deleted publication "${publication.title}"`,
  });

  res.status(200).json({ success: true, message: "Publication deleted" });
});

/* ------------------------------ DOI auto-fill ------------------------------ */

const CROSSREF_TYPES = {
  "journal-article": "journal-article",
  "proceedings-article": "conference-paper",
  "book-chapter": "book-chapter",
  "posted-content": "preprint",
  dissertation: "thesis",
};

// Crossref dates are [year, month?, day?] — pad to a full YYYY-MM-DD.
const crossrefDate = (msg) => {
  const parts =
    (msg["published-online"] || msg["published-print"] || msg.published || msg.issued)?.["date-parts"]?.[0] || [];
  const [y, m = 1, d = 1] = parts;
  if (!y) return "";
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
};

// GET /api/publications/doi-lookup?doi=10.1007/... — permission: publications.
// Looks the DOI up in the public Crossref registry and returns form values.
// Nothing is saved: the admin reviews them, adds a summary, then saves.
export const lookupDoi = asyncHandler(async (req, res) => {
  const doi = normalizeDoi(req.query.doi);
  if (!doi) {
    res.status(400);
    throw new Error("That doesn't look like a DOI (expected something like 10.1007/abc123)");
  }

  let response;
  try {
    response = await fetch(`https://api.crossref.org/works/${encodeURIComponent(doi)}`, {
      headers: { "User-Agent": "portfolio-cms/1.0 (DOI auto-fill)" },
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    res.status(502);
    throw new Error("Couldn't reach the DOI registry (Crossref). Try again, or fill the fields in by hand.");
  }

  if (response.status === 404) {
    res.status(404);
    throw new Error("No paper found for that DOI in Crossref. Check it, or fill the fields in by hand.");
  }
  if (!response.ok) {
    res.status(502);
    throw new Error(`The DOI registry returned an error (${response.status}). Try again later.`);
  }

  const msg = (await response.json()).message || {};
  const volume = msg.volume || "";
  const pubType = CROSSREF_TYPES[msg.type] || "other";

  res.status(200).json({
    success: true,
    publication: {
      title: (msg.title || []).join(" ").trim(),
      authors: (msg.author || [])
        .map((a) => [a.given, a.family].filter(Boolean).join(" ") || a.name || "")
        .filter(Boolean),
      venue: (msg["container-title"] || [])[0] || "",
      publisher: msg.publisher || "",
      pubType,
      // A journal article with no volume yet is still in the publisher's
      // "Online First" stage.
      status: pubType === "journal-article" && !volume ? "online-first" : "published",
      publishedDate: crossrefDate(msg),
      volume,
      issue: msg.issue || "",
      pages: msg.page || "",
      doi,
      url: `https://doi.org/${doi}`,
    },
  });
});
