import type { NextFunction, Request, Response } from "express";
import type { ZodError, ZodTypeAny } from "zod";
import AppError, { type IFieldError } from "../utils/AppError";

type TSchemas = {
  body?: ZodTypeAny;
  params?: ZodTypeAny;
  query?: ZodTypeAny;
};

const formatErrors = (error: ZodError): IFieldError[] =>
  error.issues.map((issue) => ({
    field: issue.path.join(".") || "body",
    message: issue.message,
  }));

const validateRequest = (schemas: TSchemas) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const errors: IFieldError[] = [];

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) errors.push(...formatErrors(result.error));
    }
    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) errors.push(...formatErrors(result.error));
    }
    if (schemas.body) {
      const result = schemas.body.safeParse(req.body ?? {});
      if (!result.success) errors.push(...formatErrors(result.error));
      else req.body = result.data;
    }

    if (errors.length > 0) {
      return next(new AppError(400, "Validation Error", errors));
    }
    next();
  };
};

export default validateRequest;
