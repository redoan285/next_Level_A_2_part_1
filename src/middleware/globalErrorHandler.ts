import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
};

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors && err.errors.length > 0 ? { errors: err.errors } : {}),
    });
  }

  //* Malformed JSON / oversized payload from express.json()
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON body" });
  }
  if (err?.type === "entity.too.large") {
    return res.status(400).json({ success: false, message: "Request body too large" });
  }

  //* Postgres unique violation
  if (err?.code === "23505") {
    return res.status(409).json({ success: false, message: "Resource already exists" });
  }

  console.error(err);
  //* Never expose stack traces or raw SQL errors
  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};

export default globalErrorHandler;
