import { Router } from "express";
import validateRequest from "../../middleware/validateRequest";
import { authController } from "./auth.controller";
import { authValidation } from "./auth.validation";

const router = Router();

// /api/v1/auth/signup
router.post(
  "/signup",
  validateRequest({ body: authValidation.signupSchema }),
  authController.signupUser,
);

// /api/v1/auth/login
router.post(
  "/login",
  validateRequest({ body: authValidation.loginSchema }),
  authController.loginUser,
);

export const authRoute = router;
