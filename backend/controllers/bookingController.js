const Booking = require("../models/Booking");
const Listing = require("../models/Listing");
const User = require("../models/User");

exports.createBooking = async (req, res) => {
  try {
    const { listing, date, guests } = req.body;
    if (!listing || !date || !guests) {
      return res.status(400).json({ message: "Listing, date and guests are required" });
    }

    const guestCount = Number(guests);
    if (!Number.isInteger(guestCount) || guestCount < 1) {
      return res.status(400).json({ message: "Guests must be a whole number, at least 1" });
    }

    // keep only the day (midnight UTC) and refuse dates in the past
    const day = new Date(date);
    if (isNaN(day.getTime())) {
      return res.status(400).json({ message: "The date is not valid" });
    }
    day.setUTCHours(0, 0, 0, 0);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (day < today) {
      return res.status(400).json({ message: "The date cannot be in the past" });
    }

    // only travelers can book
    const user = await User.findById(req.user.id);
    if (!user || user.role !== "traveler") {
      return res.status(403).json({ message: "Only travelers can book" });
    }

    const found = await Listing.findById(listing);
    if (!found) {
      return res.status(404).json({ message: "Listing not found" });
    }

    // add up the guests already booked for this listing on this day
    const nextDay = new Date(day);
    nextDay.setUTCDate(day.getUTCDate() + 1);
    const sameDay = await Booking.find({
      listing: found._id,
      status: "confirmed",
      date: { $gte: day, $lt: nextDay },
    });
    const booked = sameDay.reduce((sum, b) => sum + b.guests, 0);
    if (booked + guestCount > found.capacity) {
      const left = Math.max(0, found.capacity - booked);
      return res.status(400).json({ message: `This listing is full for that date (${left} places left)` });
    }

    // the traveler comes from the token, not from the form
    const booking = await Booking.create({
      listing: found._id,
      traveler: req.user.id,
      date: day,
      guests: guestCount,
    });
    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ traveler: req.user.id })
      .populate("listing", "title type city price")
      .sort({ createdAt: -1 });
    res.status(200).json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    if (booking.traveler.toString() !== req.user.id) {
      return res.status(403).json({ message: "This is not your booking" });
    }
    if (booking.status === "cancelled") {
      return res.status(400).json({ message: "This booking is already cancelled" });
    }
    booking.status = "cancelled";
    await booking.save();
    res.status(200).json(booking);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};