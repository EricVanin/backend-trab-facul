import mongoose from "mongoose";

const RecipientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    phone: {
      type: String,
      trim: true,
      validate: {
        validator: (v) => !v || /^\+\d{8,15}$/.test(v),
        message: "Telefone deve estar no formato E.164, ex: +5511999998888",
      },
    },
  },
  { _id: false }
);

const AddressSchema = new mongoose.Schema(
  {
    street: { type: String, required: true, trim: true, maxlength: 200 },
    number: { type: String, required: true, trim: true, maxlength: 20 },
    complement: { type: String, trim: true, maxlength: 120 },
    neighborhood: { type: String, trim: true, maxlength: 120 },
    city: { type: String, required: true, trim: true, maxlength: 120 },
    state: { type: String, required: true, trim: true, maxlength: 60 },
    country: { type: String, default: "Brasil", trim: true, maxlength: 80 },
    postalCode: { type: String, trim: true, maxlength: 20 },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: {
        type: [Number],
        // [lng, lat]
        validate: {
          validator: (v) =>
            !v || (v.length === 2 && v.every((n) => typeof n === "number")),
          message: "location.coordinates deve ser [lng, lat]",
        },
      },
    },
  },
  { _id: false }
);

const DeliverySchema = new mongoose.Schema(
  {
    recipient: { type: RecipientSchema, required: true },
    address: { type: AddressSchema, required: true },
    status: {
      type: String,
      enum: [
        "pending",
        "assigned",
        "out_for_delivery",
        "delivered",
        "failed",
        "canceled",
      ],
      default: "pending",
      index: true,
    },
    scheduledAt: { type: Date, index: true },
    deliveredAt: { type: Date },
    trackingCode: { type: String, unique: true, sparse: true, index: true },
    notes: { type: String, maxlength: 2000 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

DeliverySchema.index({ "address.location": "2dsphere" });
DeliverySchema.index({ status: 1, scheduledAt: 1 });
DeliverySchema.index({ "recipient.name": "text", "address.city": "text" });

export default mongoose.model("Delivery", DeliverySchema);
