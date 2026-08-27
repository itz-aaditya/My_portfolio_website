// Restricts a route to a set of roles. A "superadmin" always bypasses this check.
// Usage: checkRole('superadmin') or checkRole(['admin', 'superadmin'])
export const checkRole = (roles) => {
  const allowed = Array.isArray(roles) ? roles : [roles];

  return (req, res, next) => {
    if (!req.user) {
      res.status(401);
      throw new Error("Not authorized");
    }

    if (req.user.role === "superadmin" || allowed.includes(req.user.role)) {
      return next();
    }

    res.status(403);
    throw new Error("Forbidden: insufficient role for this action");
  };
};

// Restricts a route to users holding a specific permission string.
// A "superadmin" always bypasses this check (see User.hasPermission).
export const checkPermission = (permissionName) => (req, res, next) => {
  if (!req.user) {
    res.status(401);
    throw new Error("Not authorized");
  }

  if (req.user.hasPermission(permissionName)) {
    return next();
  }

  res.status(403);
  throw new Error(`Forbidden: missing '${permissionName}' permission`);
};
