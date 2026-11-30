import { Router } from "express";
import auth from "../../middleware/auth";
import validateRequest from "../../middleware/validateRequest";
import { USER_ROLE } from "../../types";
import { idParamSchema } from "../../utils/id";
import { eventController } from "./event.controller";
import { eventValidation } from "./event.validation";

const router = Router();

// /api/v1/events
router.post(
  "/",
  auth(USER_ROLE.organizer),
  validateRequest({ body: eventValidation.createEventSchema }),
  eventController.createEvent,
);
router.get(
  "/",
  validateRequest({ query: eventValidation.searchQuerySchema }),
  eventController.getAllEvents,
);
router.get(
  "/:id",
  validateRequest({ params: idParamSchema }),
  eventController.getSingleEvent,
);
router.patch(
  "/:id",
  auth(USER_ROLE.organizer),
  validateRequest({
    params: idParamSchema,
    body: eventValidation.updateEventSchema,
  }),
  eventController.updateEvent,
);
router.delete(
  "/:id",
  auth(USER_ROLE.organizer),
  validateRequest({ params: idParamSchema }),
  eventController.deleteEvent,
);

export const eventRoute = router;
