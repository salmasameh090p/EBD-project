const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema(
  {
    host: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["stay", "tour", "event"], required: true },
    title: { type: String, required: true },
    description: { type: String },
    city: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    date: { type: Date },
    capacity: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Listing", listingSchema);
