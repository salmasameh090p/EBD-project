import { useState, useEffect } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { API_URL } from "../config.js";

const API = `${API_URL}/bookings`;

export default function MyBookings() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");

  // an expired or invalid token sends the user back to the login page
  const handleUnauthorized = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const loadBookings = async () => {
    try {
      const res = await fetch(`${API}/mine`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.message);
        return;
      }
      setBookings(data);
    } catch {
      setError("Could not reach the server");
    }
  };

  useEffect(() => {
    if (token) loadBookings();
  }, []);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const handleCancel = async (id) => {
    setError("");
    try {
      const res = await fetch(`${API}/${id}/cancel`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.message);
        return;
      }
      loadBookings();
    } catch {
      setError("Could not reach the server");
    }
  };

  return (
    <div className="auth-card">
      <h1>My bookings</h1>
      {error && <p className="error">{error}</p>}
      {bookings.length === 0 && !error && <p>You have no bookings yet.</p>}

      {bookings.map((booking) => (
        <div key={booking._id}>
          <h3>{booking.listing ? booking.listing.title : "Listing removed"}</h3>
          <p>
            {booking.listing && `${booking.listing.type} in ${booking.listing.city}, `}
            date {booking.date.slice(0, 10)}, {booking.guests} guest(s)
          </p>
          <p>Status: {booking.status}</p>
          {booking.status === "confirmed" && (
            <button onClick={() => handleCancel(booking._id)}>Cancel</button>
          )}
        </div>
      ))}
      <p><Link to="/listings">See all listings</Link></p>
    </div>
  );
}