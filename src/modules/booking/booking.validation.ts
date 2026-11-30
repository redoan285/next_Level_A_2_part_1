import { z } from "zod";

const createBookingSchema = z.object({
  event_id: z
    .number({ required_error: "event_id is required", invalid_type_error: "Must be a number" })
    .int("Must be an integer")
    .min(1, "Must be a positive integer")
    .max(Number.MAX_SAFE_INTEGER, "Must be a valid id"),
  tickets_booked: z
    .number({ required_error: "tickets_booked is required", invalid_type_error: "Must be a number" })
    .int("Must be an integer")
    .min(1, "Must be at least 1")
    .max(1000000, "Must be at most 1000000"),
});

export const bookingValidation = {
  createBookingSchema,
};
