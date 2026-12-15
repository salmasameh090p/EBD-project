const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema(
  {
    traveler: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
  },
  { timestamps: true }
);

// one traveler can save the same listing only once
favoriteSchema.index({ traveler: 1, listing: 1 }, { unique: true });

module.exports = mongoose.model("Favorite", favoriteSchema);
