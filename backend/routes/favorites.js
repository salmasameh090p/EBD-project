const express = require("express");
const auth = require("../middleware/auth");
const {
  addFavorite,
  getMyFavorites,
  removeFavorite,
} = require("../controllers/favoriteController");

const router = express.Router();
router.post("/", auth, addFavorite);
router.get("/mine", auth, getMyFavorites);
router.delete("/:listingId", auth, removeFavorite);

module.exports = router;
