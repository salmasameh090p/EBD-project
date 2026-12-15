const express = require("express");
const auth = require("../middleware/auth");
const {
  createReview,
  getListingReviews,
  updateReview,
  deleteReview,
} = require("../controllers/reviewController");

const router = express.Router();
router.post("/", auth, createReview);
router.get("/listing/:id", getListingReviews);
router.put("/:id", auth, updateReview);
router.delete("/:id", auth, deleteReview);

module.exports = router;