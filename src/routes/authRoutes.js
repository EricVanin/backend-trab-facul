import { Router } from "express";
import { register, login, refresh, me } from "../controllers/authController.js";
import {
  registerValidator,
  loginValidator,
} from "../validators/authValidators.js";
import { auth } from "../middlewares/auth.js";

const router = Router();

router.post("/register", registerValidator, register);
router.post("/login", loginValidator, login);
router.post("/refresh", refresh);
// 🔽 NOVO: quem sou eu (usa access token)
router.get("/me", auth(true), me);

export default router;
