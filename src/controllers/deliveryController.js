import { validationResult } from "express-validator";
import Delivery from "../models/Delivery.js";

// CREATE
export const createDelivery = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const data = {
      ...req.body,
      createdBy: req.user?.id,
    };

    const delivery = await Delivery.create(data);
    res.status(201).json(delivery);
  } catch (err) {
    next(err);
  }
};

// READ - listagem com filtros
export const listDeliveries = async (req, res, next) => {
  try {
    const { q, status, city, from, to, page = 1, limit = 20 } = req.query;

    const where = {};
    if (status) where.status = status;
    if (city) where["address.city"] = city;
    if (from || to) {
      where.scheduledAt = {};
      if (from) where.scheduledAt.$gte = new Date(from);
      if (to) where.scheduledAt.$lte = new Date(to);
    }
    if (q) where.$text = { $search: q };

    const skip = (Number(page) - 1) * Number(limit);

    const [items, total] = await Promise.all([
      Delivery.find(where)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Delivery.countDocuments(where),
    ]);

    res.json({
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
      items,
    });
  } catch (err) {
    next(err);
  }
};

// READ - detalhe
export const getDelivery = async (req, res, next) => {
  try {
    const delivery = await Delivery.findById(req.params.id);
    if (!delivery)
      return res.status(404).json({ message: "Entrega não encontrada" });
    res.json(delivery);
  } catch (err) {
    next(err);
  }
};

// UPDATE
export const updateDelivery = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const payload = { ...req.body, updatedBy: req.user?.id };

    const delivery = await Delivery.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!delivery)
      return res.status(404).json({ message: "Entrega não encontrada" });
    res.json(delivery);
  } catch (err) {
    next(err);
  }
};

// PATCH - status
export const patchStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status)
      return res
        .status(400)
        .json({ message: "Campo 'status' é obrigatório para PATCH" });

    const delivery = await Delivery.findByIdAndUpdate(
      req.params.id,
      {
        status,
        updatedBy: req.user?.id,
        deliveredAt: status === "delivered" ? new Date() : undefined,
      },
      { new: true, runValidators: true }
    );
    if (!delivery)
      return res.status(404).json({ message: "Entrega não encontrada" });
    res.json(delivery);
  } catch (err) {
    next(err);
  }
};

// DELETE (hard delete; se quiser soft, troca por flag isDeleted)
export const deleteDelivery = async (req, res, next) => {
  try {
    const delivery = await Delivery.findByIdAndDelete(req.params.id);
    if (!delivery)
      return res.status(404).json({ message: "Entrega não encontrada" });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
