import { withTransaction } from "../../db/transaction.repository";
import type { IAuthUser } from "../../types";
import AppError from "../../utils/AppError";
import { eventRepository } from "../event/event.repository";
import type { ICreateBooking } from "./booking.interface";
import { bookingRepository } from "./booking.repository";

// price (decimal string) * tickets, computed in integer cents to avoid float drift
const calculateTotalPrice = (price: string, tickets: number): string => {
  const cents = Math.round(Number(price) * 100);
  return ((cents * tickets) / 100).toFixed(2);
};

const hasPassed = (date: Date): boolean => new Date(date).getTime() < Date.now();

const createBookingIntoDB = async (payload: ICreateBooking, user: IAuthUser) => {
  return withTransaction(async (client) => {
    // 1-> Find the event (404)
    const event = await eventRepository.findByIdForUpdate(payload.event_id, client);
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    // 2-> Organizers cannot book their own events (403)
    if (event.organizer_id === user.id) {
      throw new AppError(403, "Organizers cannot book tickets for their own events");
    }
    // 3-> Event date already passed (400)
    if (hasPassed(event.date)) {
      throw new AppError(400, "Cannot book tickets for an event that has already passed");
    }
    // 4-> Enough seats? (400)
    if (event.available_seats < payload.tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    // 5-> total_price = price * tickets, decrement seats, insert booking
    const booking = await bookingRepository.create(
      {
        event_id: event.id,
        attendee_id: user.id,
        tickets_booked: payload.tickets_booked,
        total_price: calculateTotalPrice(event.price, payload.tickets_booked),
      },
      client,
    );
    await eventRepository.adjustAvailableSeats(
      event.id,
      -payload.tickets_booked,
      client,
    );

    return booking;
  });
};

const getUserBookingsFromDB = async (user: IAuthUser) => {
  const rows = await bookingRepository.findByAttendeeWithEvent(user.id);

  return rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBookingFromDB = async (id: number, user: IAuthUser) => {
  return withTransaction(async (client) => {
    // 404 first, then ownership (403)
    const existing = await bookingRepository.findById(id, client);
    if (!existing) {
      throw new AppError(404, "Booking not found");
    }
    if (existing.attendee_id !== user.id) {
      throw new AppError(403, "You can only cancel your own bookings");
    }

    // Lock order: event first, then booking (avoids deadlocks)
    const event = await eventRepository.findByIdForUpdate(existing.event_id, client);
    const booking = await bookingRepository.findByIdForUpdate(id, client);
    if (!event || !booking) {
      throw new AppError(404, "Booking not found");
    }
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }
    if (hasPassed(event.date)) {
      throw new AppError(400, "Cannot cancel a booking after the event has started");
    }

    const cancelled = await bookingRepository.markCancelled(id, client);
    await eventRepository.adjustAvailableSeats(event.id, booking.tickets_booked, client);

    return cancelled;
  });
};

export const bookingService = {
  createBookingIntoDB,
  getUserBookingsFromDB,
  cancelBookingFromDB,
};
