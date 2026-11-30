import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config";
import type { Role } from "../types";
import AppError from "../utils/AppError";

const ALL_ROLES: Role[] = ["attendee", "organizer"];

// auth()            -> any authenticated user
// auth("organizer") -> only organizers
const auth = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // 1-> Check if the token exists (Bearer <token> or <token>)
    // 2-> Verify Token
    // 3-> Check the role (403 if not allowed)
    const header = req.headers.authorization?.trim();
    if (!header) {
      return next(new AppError(401, "Authentication token is missing"));
    }

    const token = header.replace(/^bearer\s+/i, "").trim();
    if (!token) {
      return next(new AppError(401, "Authentication token is missing"));
    }

    let decode: jwt.JwtPayload | string;
    try {
      decode = jwt.verify(token, config.jwt_secret);
    } catch {
      return next(new AppError(401, "Invalid or expired token"));
    }

    if (
      typeof decode === "string" ||
      typeof decode.id !== "number" ||
      !ALL_ROLES.includes(decode.role)
    ) {
      return next(new AppError(401, "Invalid or expired token"));
    }

    if (roles.length && !roles.includes(decode.role)) {
      return next(
        new AppError(403, "You do not have permission to perform this action"),
      );
    }

    req.user = { id: decode.id, role: decode.role };
    next();
  };
};

export default auth;
