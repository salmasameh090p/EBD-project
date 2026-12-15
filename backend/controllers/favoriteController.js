const Favorite = require("../models/Favorite");
const Listing = require("../models/Listing");
const User = require("../models/User");

// only travelers can use favorites
const isTraveler = async (userId) => {
  const user = await User.findById(userId);
  return user && user.role === "traveler";
};

exports.addFavorite = async (req, res) => {
  try {
    const { listing } = req.body;
    if (!listing) {
      return res.status(400).json({ message: "Listing is required" });
    }
    if (!(await isTraveler(req.user.id))) {
      return res.status(403).json({ message: "Only travelers can save favorites" });
    }
    const found = await Listing.findById(listing);
    if (!found) {
      return res.status(404).json({ message: "Listing not found" });
    }
    const already = await Favorite.findOne({ traveler: req.user.id, listing: found._id });
    if (already) {
      return res.status(400).json({ message: "Already in your favorites" });
    }
    // the traveler comes from the token, not from the form
    const favorite = await Favorite.create({ traveler: req.user.id, listing: found._id });
    res.status(201).json(favorite);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getMyFavorites = async (req, res) => {
  try {
    if (!(await isTraveler(req.user.id))) {
      return res.status(403).json({ message: "Only travelers have favorites" });
    }
    const favorites = await Favorite.find({ traveler: req.user.id })
      .populate("listing", "title type city price capacity date")
      .sort({ createdAt: -1 });
    res.json(favorites);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.removeFavorite = async (req, res) => {
  try {
    const removed = await Favorite.findOneAndDelete({
      traveler: req.user.id,
      listing: req.params.listingId,
    });
    if (!removed) {
      return res.status(404).json({ message: "Favorite not found" });
    }
    res.json({ message: "Removed from favorites" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
