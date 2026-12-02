import { withTransaction } from "../../db/transaction.repository";
import type { IAuthUser } from "../../types";
import AppError from "../../utils/AppError";
import { bookingRepository } from "../booking/booking.repository";
import type { ICreateEvent, TUpdateEvent } from "./event.interface";
import { eventRepository } from "./event.repository";

const createEventIntoDB = async (payload: ICreateEvent, user: IAuthUser) => {
  // organizer_id always comes from the JWT, never from the body
  return eventRepository.create(payload, user.id);
};

const getAllEventsFromDB = async (search?: string) => {
  return eventRepository.findAll(search);
};

const getSingleEventFromDB = async (id: number) => {
  const row = await eventRepository.findByIdWithOrganizer(id);
  if (!row) {
    throw new AppError(404, "Event not found");
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: row.date,
    location: row.location,
    total_seats: row.total_seats,
    available_seats: row.available_seats,
    price: row.price,
    organizer_id: row.organizer_id,
    organizer: {
      id: row.organizer_id,
      name: row.organizer_name,
      email: row.organizer_email,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
};

const updateEventFromDB = async (
  id: number,
  user: IAuthUser,
  payload: TUpdateEvent,
) => {
  return withTransaction(async (client) => {
    // 404 first, then ownership (403)
    const event = await eventRepository.findByIdForUpdate(id, client);
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    if (user.role !== "organizer" || event.organizer_id !== user.id) {
      throw new AppError(403, "You can only modify your own events");
    }

    // Seat adjustment: available_seats = new_total_seats - sold
    let availableSeats: number | undefined;
    if (payload.total_seats !== undefined) {
      const sold = await bookingRepository.sumConfirmedTickets(id, client);
      availableSeats = payload.total_seats - sold;
      if (availableSeats < 0) {
        throw new AppError(
          400,
          "total_seats cannot be lower than the number of tickets already sold",
        );
      }
    }

    return eventRepository.update(id, payload, availableSeats, client);
  });
};

const deleteEventFromDB = async (id: number, user: IAuthUser) => {
  return withTransaction(async (client) => {
    const event = await eventRepository.findByIdForUpdate(id, client);
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    if (user.role !== "organizer" || event.organizer_id !== user.id) {
      throw new AppError(403, "You can only delete your own events");
    }

    const confirmed = await bookingRepository.countConfirmed(id, client);
    if (confirmed > 0) {
      throw new AppError(400, "Cannot delete an event that has confirmed bookings");
    }

    await eventRepository.remove(id, client);
  });
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventFromDB,
  deleteEventFromDB,
};
