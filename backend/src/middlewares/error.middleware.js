// 404 handler — reached when no route matched.
export const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Not Found - ${req.originalUrl}`));
};

// Central error handler. Must keep the 4-arg signature for Express to detect it.
export const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // Mongoose: bad ObjectId
  if (err.name === "CastError" && err.kind === "ObjectId") {
    statusCode = 404;
    message = "Resource not found";
  }

  // Mongoose: duplicate key
  if (err.code === 11000) {
    statusCode = 400;
    message = `Duplicate value for: ${Object.keys(err.keyValue).join(", ")}`;
  }

  // Mongoose: validation
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  const isProduction = process.env.NODE_ENV === "production";

  // Always log the real error server-side, even when we hide details from the client.
  if (statusCode >= 500) {
    console.error(err);
  }

  // Below 500, `message` is one of our own intentional, safe-to-show strings
  // (validation errors, "not found", etc). At 500+ it may be a raw driver/
  // runtime error, so in production we swap it for a generic message instead.
  if (statusCode >= 500 && isProduction) {
    message = "Internal server error";
  }

  res.status(statusCode).json({
    success: false,
    message,
    stack: isProduction ? undefined : err.stack,
  });
};
