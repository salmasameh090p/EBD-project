const express = require("express");
const auth = require("../middleware/auth");
const {
  createBooking,
  getMyBookings,
  cancelBooking,
} = require("../controllers/bookingController");

const router = express.Router();
router.post("/", auth, createBooking);
router.get("/mine", auth, getMyBookings);
router.put("/:id/cancel", auth, cancelBooking);

module.exports = router;