import { useState, useEffect } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import Reviews from "../components/Reviews.jsx";
import { API_URL } from "../config.js";

const API = API_URL;

export default function BookListing() {
  const { id } = useParams();
  const token = localStorage.getItem("token");
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ date: "", guests: 1 });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadListing = async () => {
      try {
        const res = await fetch(`${API}/listings`);
        const data = await res.json();
        setListing(data.find((item) => item._id === id) || null);
      } catch {
        setError("Could not reach the server");
      }
      setLoading(false);
    };
    loadListing();
  }, [id]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const res = await fetch(`${API}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ listing: id, date: form.date, guests: form.guests }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message);
        return;
      }
      setMessage("Booking confirmed!");
    } catch {
      setError("Could not reach the server");
    }
  };

  if (loading) {
    return <div className="auth-card"><p>Loading...</p></div>;
  }

  if (!listing) {
    return (
      <div className="auth-card">
        <p>Listing not found.</p>
        {error && <p className="error">{error}</p>}
        <p><Link to="/listings">Back to listings</Link></p>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <h1>{listing.title}</h1>
      <p>{listing.type} in {listing.city}, price {listing.price}, capacity {listing.capacity}</p>
      {listing.description && <p>{listing.description}</p>}
      {listing.date && <p>Date: {listing.date.slice(0, 10)}</p>}

      <form onSubmit={handleSubmit}>
        <input name="date" type="date" value={form.date} onChange={handleChange} />
        <input
          name="guests"
          type="number"
          min="1"
          max={listing.capacity}
          placeholder="Guests"
          value={form.guests}
          onChange={handleChange}
        />
        <button type="submit">Book</button>
      </form>

      {error && <p className="error">{error}</p>}
      {message && (
        <p>{message} <Link to="/my-bookings">See my bookings</Link></p>
      )}

      <Reviews listingId={id} />

      <p><Link to="/listings">Back to listings</Link></p>
    </div>
  );
}