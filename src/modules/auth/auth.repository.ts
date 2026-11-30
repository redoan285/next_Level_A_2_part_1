import { pool, type Queryable } from "../../db";
import type { Role } from "../../types";
import type { IUser, TPublicUser } from "./auth.interface";

const findByEmail = async (
  email: string,
  db: Queryable = pool,
): Promise<IUser | null> => {
  const result = await db.query<IUser>(
    `
    SELECT id, name, email, password, role, created_at, updated_at
    FROM users WHERE LOWER(email) = LOWER($1)
    `,
    [email],
  );
  return result.rows[0] ?? null;
};

const create = async (
  payload: { name: string; email: string; password: string; role: Role },
  db: Queryable = pool,
): Promise<TPublicUser> => {
  const result = await db.query<TPublicUser>(
    `
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, name, email, role, created_at, updated_at
    `,
    [payload.name, payload.email, payload.password, payload.role],
  );
  return result.rows[0] as TPublicUser;
};

export const authRepository = {
  findByEmail,
  create,
};
