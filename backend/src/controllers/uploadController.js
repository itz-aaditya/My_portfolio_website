import asyncHandler from "../utils/asyncHandler.js";
import cloudinary from "../config/cloudinary.js";

// POST /api/upload/signature
// Signs a timestamped upload request so the frontend can upload straight to
// Cloudinary without ever touching CLOUDINARY_API_SECRET.
export const getUploadSignature = asyncHandler(async (req, res) => {
  const timestamp = Math.round(Date.now() / 1000);
  const folder = (req.body?.folder || "my-cms-portfolio").toString();

  const paramsToSign = { timestamp, folder };

  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET
  );

  res.status(200).json({
    success: true,
    timestamp,
    signature,
    folder,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  });
});
