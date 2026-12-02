import { z } from "zod";

export const MAX_PG_INT = 2147483647;

// Used for every `:id` path parameter
export const idParamSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, "Must be a positive integer")
    .refine(
      (v) =>
        Number.isSafeInteger(Number(v)) &&
        Number(v) > 0 &&
        Number(v) <= MAX_PG_INT,
      "Must be a valid positive integer",
    ),
});

export const isPgInt = (id: number): boolean =>
  Number.isInteger(id) && id > 0 && id <= MAX_PG_INT;
