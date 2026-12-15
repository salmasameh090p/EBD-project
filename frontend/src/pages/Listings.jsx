import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { API_URL } from "../config.js";
import FavoriteButton from "../components/FavoriteButton.jsx";

export default function Listings() {
  const [listings, setListings] = useState([]);
  const [params] = useSearchParams();

  useEffect(() => {
    fetch(`${API_URL}/listings`)
      .then((res) => res.json())
      .then((data) => setListings(data));
  }, []);

  // read what the home page search sent
  const city = (params.get("city") || "").trim().toLowerCase();
  const maxPrice = Number(params.get("maxPrice")) || Infinity;
  const guests = Number(params.get("guests")) || 1;

  const results = listings.filter(
    (listing) =>
      listing.city.toLowerCase().includes(city) &&
      listing.price <= maxPrice &&
      listing.capacity >= guests
  );

  return (
    <div className="auth-card">
      <h1>Listings</h1>
      <p><Link to="/my-listings">My listings</Link></p>
      {results.length === 0 && <p>No listings found.</p>}
      {results.map((listing) => (
        <div key={listing._id}>
          <h3>{listing.title}</h3>
          <p>{listing.type} in {listing.city}, price {listing.price}, capacity {listing.capacity}</p>
          <p>{listing.description}</p>
          {listing.date && <p>Date: {listing.date.slice(0, 10)}</p>}
          <Link to={`/listings/${listing._id}`}>Book</Link>
          <FavoriteButton listingId={listing._id} />
        </div>
      ))}
    </div>
  );
}