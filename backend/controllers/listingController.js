const Listing = require("../models/Listing");

exports.createListing = async (req, res) => {
  try {
        // only hosts can create listings
    if (req.user.role !== "host") {
      return res.status(403).json({ message: "Only hosts can create listings" });
    }
    const { type, title, description, city, price, date, capacity } = req.body;
    // the host comes from the token, not from the form
    const listing = await Listing.create({
      host: req.user.id,
      type, title, description, city, price, date, capacity,
    });
    res.status(201).json(listing);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getListings = async (req, res) => {
  try {
    const listings = await Listing.find();
    res.status(200).json(listings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }
    if (listing.host.toString() !== req.user.id) {
      return res.status(403).json({ message: "This is not your listing" });
    }
    const { type, title, description, city, price, date, capacity } = req.body;
    const updated = await Listing.findByIdAndUpdate(
      req.params.id,
      { type, title, description, city, price, date, capacity },
      { returnDocument: "after", runValidators: true }
    );
    res.status(200).json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }
    if (listing.host.toString() !== req.user.id) {
      return res.status(403).json({ message: "This is not your listing" });
    }
    await Listing.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Listing deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
