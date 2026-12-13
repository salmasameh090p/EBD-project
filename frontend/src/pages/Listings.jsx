import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function Listings() {
  const [listings, setListings] = useState([]);

  useEffect(() => {
    fetch("http://localhost:3000/api/listings")
      .then((res) => res.json())
      .then((data) => setListings(data));
  }, []);

  return (
    <div className="auth-card">
      <h1>Listings</h1>
      <p><Link to="/my-listings">My listings</Link></p>
      {listings.map((listing) => (
        <div key={listing._id}>
          <h3>{listing.title}</h3>
          <p>{listing.type} in {listing.city}, price {listing.price}, capacity {listing.capacity}</p>
          <p>{listing.description}</p>
          {listing.date && <p>Date: {listing.date.slice(0, 10)}</p>}
          <Link to={`/listings/${listing._id}`}>Book</Link>
        </div>
      ))}
    </div>
  );
}