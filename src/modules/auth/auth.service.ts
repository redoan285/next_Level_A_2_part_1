import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import config from "../../config";
import AppError from "../../utils/AppError";
import type { ILoginPayload, ISignupPayload } from "./auth.interface";
import { authRepository } from "./auth.repository";

const SALT_ROUNDS = 10;

const signupUserIntoDB = async (payload: ISignupPayload) => {
  // Check if the email already exists -> 409
  // Hash the password -> save the user (password is never returned)
  const existing = await authRepository.findByEmail(payload.email);
  if (existing) {
    throw new AppError(409, "Email already registered");
  }

  const hashPassword = await bcrypt.hash(payload.password, SALT_ROUNDS);

  try {
    return await authRepository.create({
      name: payload.name,
      email: payload.email,
      password: hashPassword,
      role: payload.role ?? "attendee",
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new AppError(409, "Email already registered");
    }
    throw error;
  }
};

const loginUserIntoDB = async (payload: ILoginPayload) => {
  // Check if the user exist -> Check if the password match -> generate jwt token
  // Same message for both failures
  const user = await authRepository.findByEmail(payload.email);
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const matchPassword = await bcrypt.compare(payload.password, user.password);
  if (!matchPassword) {
    throw new AppError(401, "Invalid email or password");
  }

  const jwtPayload = { id: user.id, role: user.role };

  const token = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: config.jwt_expires_in as SignOptions["expiresIn"],
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signupUserIntoDB,
  loginUserIntoDB,
};
