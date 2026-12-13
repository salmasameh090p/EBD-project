const express = require("express");
const auth = require("../middleware/auth");
const {
  createListing,
  getListings,
  updateListing,
  deleteListing,
} = require("../controllers/listingController");

const router = express.Router();
router.post("/", auth, createListing);
router.get("/", getListings);
router.put("/:id", auth, updateListing);
router.delete("/:id", auth, deleteListing);

module.exports = router;
