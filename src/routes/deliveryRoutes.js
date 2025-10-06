import { Router } from "express";
import {
  createDelivery,
  listDeliveries,
  getDelivery,
  updateDelivery,
  patchStatus,
  deleteDelivery,
} from "../controllers/deliveryController.js";
import {
  createDeliveryValidator,
  updateDeliveryValidator,
} from "../validators/deliveryValidators.js";
import { auth, requireRole } from "../middlewares/auth.js";

const router = Router();

router.use(auth(true)); // todas requerem JWT (admin ou user)

router.get("/", listDeliveries); // admin/user
router.get("/:id", getDelivery); // admin/user
router.post("/", createDeliveryValidator, createDelivery); // admin/user
router.put("/:id", updateDeliveryValidator, updateDelivery); // admin/user
router.patch("/:id/status", updateDeliveryValidator, patchStatus); // admin/user
router.delete("/:id", requireRole("admin"), deleteDelivery); // 🔒 admin somente

export default router;
