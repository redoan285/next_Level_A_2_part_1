import type { Role } from "../../types";

export interface IUser {
  id: number;
  name: string;
  email: string;
  password: string;
  role: Role;
  created_at: Date;
  updated_at: Date;
}

export type TPublicUser = Omit<IUser, "password">;

export interface ISignupPayload {
  name: string;
  email: string;
  password: string;
  role?: Role | undefined;
}

export interface ILoginPayload {
  email: string;
  password: string;
}
