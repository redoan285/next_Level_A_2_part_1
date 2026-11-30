import { z } from "zod";

const text = (label: string, max?: number) => {
  let schema = z
    .string({ required_error: `${label} is required`, invalid_type_error: "Must be a string" })
    .trim()
    .min(1, `${label} is required`);
  if (max) schema = schema.max(max, `Must be at most ${max} characters`);
  return schema;
};

// Strict ISO 8601 check: rejects impossible calendar dates like 2026-02-30
const ISO_DATE =
  /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2})?)?$/;

const isValidIsoDate = (value: string): boolean => {
  const m = ISO_DATE.exec(value);
  if (!m) return false;

  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const hour = m[4] === undefined ? 0 : Number(m[4]);
  const minute = m[5] === undefined ? 0 : Number(m[5]);
  const second = m[6] === undefined ? 0 : Number(m[6]);

  if (month < 1 || month > 12) return false;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day < 1 || day > daysInMonth) return false;
  if (hour > 23 || minute > 59 || second > 59) return false;

  return !Number.isNaN(Date.parse(value));
};

const dateField = z
  .string({ required_error: "Date is required", invalid_type_error: "Must be a valid ISO date string" })
  .trim()
  .refine(isValidIsoDate, "Must be a valid ISO date string")
  .transform((v) => new Date(v).toISOString());

const totalSeats = z
  .number({ required_error: "total_seats is required", invalid_type_error: "Must be a number" })
  .int("Must be an integer")
  .min(1, "Must be greater than 0")
  .max(1000000, "Must be at most 1000000");

const price = z
  .number({ required_error: "price is required", invalid_type_error: "Must be a number" })
  .min(0, "Must be 0 or greater")
  .max(99999999.99, "Too large")
  .refine(
    (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6,
    "Must have at most 2 decimal places",
  );

const createEventSchema = z.object({
  title: text("Title", 255),
  description: text("Description"),
  category: text("Category", 100),
  date: dateField,
  location: text("Location", 255),
  total_seats: totalSeats,
  price,
});

const updateEventSchema = z
  .object({
    title: text("Title", 255).optional(),
    description: text("Description").optional(),
    category: text("Category", 100).optional(),
    date: dateField.optional(),
    location: text("Location", 255).optional(),
    total_seats: totalSeats.optional(),
    price: price.optional(),
  })
  .refine((obj) => Object.values(obj).some((v) => v !== undefined), {
    message: "At least one updatable field is required",
  });

const searchQuerySchema = z.object({
  search: z.string().optional(),
});

export const eventValidation = {
  createEventSchema,
  updateEventSchema,
  searchQuerySchema,
};
