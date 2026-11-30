import { pool, type Queryable } from "../../db";
import { isPgInt } from "../../utils/id";
import type {
  ICreateEvent,
  IEvent,
  IEventWithOrganizer,
  TUpdateEvent,
} from "./event.interface";

const COLUMNS =
  "id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at";

// Whitelist of columns that may appear in the dynamic SET clause
const UPDATABLE_FIELDS = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
] as const;

const escapeLike = (term: string) => term.replace(/[\\%_]/g, (c) => `\\${c}`);

const create = async (
  payload: ICreateEvent,
  organizerId: number,
  db: Queryable = pool,
): Promise<IEvent> => {
  const result = await db.query<IEvent>(
    `
    INSERT INTO events
      (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING ${COLUMNS}
    `,
    [
      payload.title,
      payload.description,
      payload.category,
      payload.date,
      payload.location,
      payload.total_seats,
      payload.price,
      organizerId,
    ],
  );
  return result.rows[0] as IEvent;
};

const findAll = async (
  search: string | undefined,
  db: Queryable = pool,
): Promise<IEvent[]> => {
  if (search && search.trim().length > 0) {
    const pattern = `%${escapeLike(search.trim())}%`;
    const result = await db.query<IEvent>(
      `
      SELECT ${COLUMNS} FROM events
      WHERE title ILIKE $1 OR description ILIKE $1
      ORDER BY created_at DESC, id DESC
      `,
      [pattern],
    );
    return result.rows;
  }

  const result = await db.query<IEvent>(
    `SELECT ${COLUMNS} FROM events ORDER BY created_at DESC, id DESC`,
  );
  return result.rows;
};

const findByIdWithOrganizer = async (
  id: number,
  db: Queryable = pool,
): Promise<IEventWithOrganizer | null> => {
  if (!isPgInt(id)) return null;
  const result = await db.query<IEventWithOrganizer>(
    `
    SELECT e.id, e.title, e.description, e.category, e.date, e.location,
           e.total_seats, e.available_seats, e.price, e.organizer_id,
           e.created_at, e.updated_at,
           u.name AS organizer_name, u.email AS organizer_email
    FROM events e
    JOIN users u ON u.id = e.organizer_id
    WHERE e.id = $1
    `,
    [id],
  );
  return result.rows[0] ?? null;
};

// Row-locks the event (use inside a transaction)
const findByIdForUpdate = async (
  id: number,
  db: Queryable,
): Promise<IEvent | null> => {
  if (!isPgInt(id)) return null;
  const result = await db.query<IEvent>(
    `SELECT ${COLUMNS} FROM events WHERE id = $1 FOR UPDATE`,
    [id],
  );
  return result.rows[0] ?? null;
};

// Dynamic but fully parameterized UPDATE: only provided fields are changed
const update = async (
  id: number,
  payload: TUpdateEvent,
  availableSeats: number | undefined,
  db: Queryable = pool,
): Promise<IEvent> => {
  const sets: string[] = [];
  const values: unknown[] = [];

  for (const field of UPDATABLE_FIELDS) {
    const value = payload[field];
    if (value !== undefined) {
      values.push(value);
      sets.push(`${field} = $${values.length}`);
    }
  }
  if (availableSeats !== undefined) {
    values.push(availableSeats);
    sets.push(`available_seats = $${values.length}`);
  }
  sets.push("updated_at = NOW()");

  values.push(id);
  const result = await db.query<IEvent>(
    `UPDATE events SET ${sets.join(", ")} WHERE id = $${values.length} RETURNING ${COLUMNS}`,
    values,
  );
  return result.rows[0] as IEvent;
};

const adjustAvailableSeats = async (
  id: number,
  delta: number,
  db: Queryable,
): Promise<IEvent> => {
  const result = await db.query<IEvent>(
    `
    UPDATE events
    SET available_seats = available_seats + $1, updated_at = NOW()
    WHERE id = $2
    RETURNING ${COLUMNS}
    `,
    [delta, id],
  );
  return result.rows[0] as IEvent;
};

const remove = async (id: number, db: Queryable = pool): Promise<void> => {
  await db.query("DELETE FROM events WHERE id = $1", [id]);
};

export const eventRepository = {
  create,
  findAll,
  findByIdWithOrganizer,
  findByIdForUpdate,
  update,
  adjustAvailableSeats,
  remove,
};
