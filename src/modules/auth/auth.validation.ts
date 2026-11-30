import { z } from "zod";

const signupSchema = z.object({
  name: z
    .string({ required_error: "Name is required", invalid_type_error: "Must be a string" })
    .trim()
    .min(1, "Name is required")
    .max(255, "Must be at most 255 characters"),
  email: z
    .string({ required_error: "Email is required", invalid_type_error: "Must be a string" })
    .trim()
    .min(1, "Email is required")
    .max(255, "Must be at most 255 characters")
    .email("Must be a valid email address"),
  password: z
    .string({ required_error: "Password is required", invalid_type_error: "Must be a string" })
    .min(6, "Must be at least 6 characters")
    .max(128, "Must be at most 128 characters"),
  role: z
    .enum(["attendee", "organizer"], {
      errorMap: () => ({ message: "Must be either attendee or organizer" }),
    })
    .optional(),
});

const loginSchema = z.object({
  email: z
    .string({ required_error: "Email is required", invalid_type_error: "Must be a string" })
    .trim()
    .min(1, "Email is required")
    .email("Must be a valid email address"),
  password: z
    .string({ required_error: "Password is required", invalid_type_error: "Must be a string" })
    .min(1, "Password is required"),
});

export const authValidation = {
  signupSchema,
  loginSchema,
};
