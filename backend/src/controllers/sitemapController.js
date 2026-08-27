import asyncHandler from "../utils/asyncHandler.js";
import Blog from "../models/Blog.js";

// GET /sitemap.xml — public, regenerated on every request from live content.
// Not under /api since search engines expect sitemap.xml at a conventional path.
export const getSitemap = asyncHandler(async (req, res) => {
  const siteUrl = (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/$/, "");

  const blogs = await Blog.find().select("slug updatedAt createdAt").sort({ createdAt: -1 });

  const staticUrls = [
    { loc: `${siteUrl}/`, changefreq: "weekly", priority: "1.0" },
    { loc: `${siteUrl}/blog`, changefreq: "weekly", priority: "0.8" },
  ];

  const blogUrls = blogs.map((b) => ({
    loc: `${siteUrl}/blog/${b.slug}`,
    lastmod: (b.updatedAt || b.createdAt).toISOString().split("T")[0],
    changefreq: "monthly",
    priority: "0.6",
  }));

  const urls = [...staticUrls, ...blogUrls];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
${u.lastmod ? `    <lastmod>${u.lastmod}</lastmod>\n` : ""}    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;

  res.set("Content-Type", "application/xml");
  res.status(200).send(xml);
});
