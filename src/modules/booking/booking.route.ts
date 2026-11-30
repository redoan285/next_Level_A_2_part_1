import { Router } from "express";
import auth from "../../middleware/auth";
import validateRequest from "../../middleware/validateRequest";
import { idParamSchema } from "../../utils/id";
import { bookingController } from "./booking.controller";
import { bookingValidation } from "./booking.validation";

const router = Router();

// /api/v1/bookings  (any authenticated user: attendee or organizer)
router.post(
  "/",
  auth(),
  validateRequest({ body: bookingValidation.createBookingSchema }),
  bookingController.createBooking,
);
router.get("/", auth(), bookingController.getUserBookings);
router.patch(
  "/:id/cancel",
  auth(),
  validateRequest({ params: idParamSchema }),
  bookingController.cancelBooking,
);

export const bookingRoute = router;
