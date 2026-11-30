import { pool, type Queryable } from "../../db";
import { isPgInt } from "../../utils/id";
import type { IBooking, IBookingWithEvent } from "./booking.interface";

const COLUMNS =
  "id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at";

const create = async (
  payload: {
    event_id: number;
    attendee_id: number;
    tickets_booked: number;
    total_price: string;
  },
  db: Queryable,
): Promise<IBooking> => {
  const result = await db.query<IBooking>(
    `
    INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
    VALUES ($1, $2, $3, $4, 'confirmed')
    RETURNING ${COLUMNS}
    `,
    [
      payload.event_id,
      payload.attendee_id,
      payload.tickets_booked,
      payload.total_price,
    ],
  );
  return result.rows[0] as IBooking;
};

const findById = async (
  id: number,
  db: Queryable = pool,
): Promise<IBooking | null> => {
  if (!isPgInt(id)) return null;
  const result = await db.query<IBooking>(
    `SELECT ${COLUMNS} FROM bookings WHERE id = $1`,
    [id],
  );
  return result.rows[0] ?? null;
};

const findByIdForUpdate = async (
  id: number,
  db: Queryable,
): Promise<IBooking | null> => {
  const result = await db.query<IBooking>(
    `SELECT ${COLUMNS} FROM bookings WHERE id = $1 FOR UPDATE`,
    [id],
  );
  return result.rows[0] ?? null;
};

const findByAttendeeWithEvent = async (
  attendeeId: number,
  db: Queryable = pool,
): Promise<IBookingWithEvent[]> => {
  const result = await db.query<IBookingWithEvent>(
    `
    SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
           e.id AS event_id, e.title AS event_title,
           e.date AS event_date, e.location AS event_location
    FROM bookings b
    JOIN events e ON e.id = b.event_id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC, b.id DESC
    `,
    [attendeeId],
  );
  return result.rows;
};

const markCancelled = async (id: number, db: Queryable): Promise<IBooking> => {
  const result = await db.query<IBooking>(
    `
    UPDATE bookings SET status = 'cancelled', updated_at = NOW()
    WHERE id = $1
    RETURNING ${COLUMNS}
    `,
    [id],
  );
  return result.rows[0] as IBooking;
};

const sumConfirmedTickets = async (
  eventId: number,
  db: Queryable,
): Promise<number> => {
  const result = await db.query<{ sold: number }>(
    `
    SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
    FROM bookings WHERE event_id = $1 AND status = 'confirmed'
    `,
    [eventId],
  );
  return result.rows[0]?.sold ?? 0;
};

const countConfirmed = async (
  eventId: number,
  db: Queryable,
): Promise<number> => {
  const result = await db.query<{ count: number }>(
    `
    SELECT COUNT(*)::int AS count
    FROM bookings WHERE event_id = $1 AND status = 'confirmed'
    `,
    [eventId],
  );
  return result.rows[0]?.count ?? 0;
};

export const bookingRepository = {
  create,
  findById,
  findByIdForUpdate,
  findByAttendeeWithEvent,
  markCancelled,
  sumConfirmedTickets,
  countConfirmed,
};
