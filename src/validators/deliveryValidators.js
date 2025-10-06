import { body } from "express-validator";

export const createDeliveryValidator = [
  body("recipient.name")
    .trim()
    .notEmpty()
    .withMessage("Nome do destinatário é obrigatório"),
  body("recipient.phone")
    .optional()
    .matches(/^\+\d{8,15}$/)
    .withMessage("Telefone E.164 esperado"),
  body("address.street").notEmpty(),
  body("address.number").notEmpty(),
  body("address.city").notEmpty(),
  body("address.state").notEmpty(),
  body("address.postalCode").optional().isString(),
  body("status")
    .optional()
    .isIn([
      "pending",
      "assigned",
      "out_for_delivery",
      "delivered",
      "failed",
      "canceled",
    ]),
];

export const updateDeliveryValidator = [
  body("status")
    .optional()
    .isIn([
      "pending",
      "assigned",
      "out_for_delivery",
      "delivered",
      "failed",
      "canceled",
    ]),
];
