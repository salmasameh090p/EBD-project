const Review = require("../models/Review");
const Listing = require("../models/Listing");
const Booking = require("../models/Booking");

exports.createReview = async (req, res) => {
  try {
    // only travelers can write reviews
    if (req.user.role !== "traveler") {
      return res.status(403).json({ message: "Only travelers can write reviews" });
    }

    const { listing, rating, comment } = req.body;
    if (!listing || !rating) {
      return res.status(400).json({ message: "Listing and rating are required" });
    }

    const stars = Number(rating);
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
      return res.status(400).json({ message: "Rating must be a whole number from 1 to 5" });
    }

    const found = await Listing.findById(listing);
    if (!found) {
      return res.status(404).json({ message: "Listing not found" });
    }

    // only a traveler who booked this listing can review it
    const booking = await Booking.findOne({
      listing: found._id,
      traveler: req.user.id,
      status: "confirmed",
    });
    if (!booking) {
      return res.status(403).json({ message: "You can only review a listing you booked" });
    }

    // one review per traveler per listing
    const existing = await Review.findOne({ listing: found._id, traveler: req.user.id });
    if (existing) {
      return res.status(400).json({ message: "You already reviewed this listing" });
    }

    // the traveler comes from the token, not from the form
    const review = await Review.create({
      listing: found._id,
      traveler: req.user.id,
      rating: stars,
      comment,
    });
    res.status(201).json(review);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getListingReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ listing: req.params.id })
      .populate("traveler", "name")
      .sort({ createdAt: -1 });
    res.status(200).json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
