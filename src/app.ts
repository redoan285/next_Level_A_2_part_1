import express, { type Application, type Request, type Response } from "express";
import { authRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/event/event.route";
import { bookingRoute } from "./modules/booking/booking.route";
import logger from "./middleware/logger";
import globalErrorHandler, { notFoundHandler } from "./middleware/globalErrorHandler";

const app: Application = express();

app.use(express.json());
app.use(logger);

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
  });
});

// 404 handler
app.use(notFoundHandler);

// Global Error Handling Middleware
app.use(globalErrorHandler);

export default app;
