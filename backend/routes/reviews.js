const express = require("express");
const auth = require("../middleware/auth");
const {
  createReview,
  getListingReviews,
} = require("../controllers/reviewController");

const router = express.Router();
router.post("/", auth, createReview);
router.get("/listing/:id", getListingReviews);

module.exports = router;
