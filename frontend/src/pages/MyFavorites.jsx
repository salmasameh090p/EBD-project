import { useState, useEffect } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { API_URL } from "../config.js";

const API = `${API_URL}/favorites`;

export default function MyFavorites() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [error, setError] = useState("");

  // an expired or invalid token sends the user back to the login page
  const handleUnauthorized = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const loadFavorites = async () => {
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
      setFavorites(data);
    } catch {
      setError("Could not reach the server");
    }
  };

  useEffect(() => {
    if (token) loadFavorites();
  }, []);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const handleRemove = async (listingId) => {
    setError("");
    try {
      const res = await fetch(`${API}/${listingId}`, {
        method: "DELETE",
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
      loadFavorites();
    } catch {
      setError("Could not reach the server");
    }
  };

  return (
    <div className="auth-card">
      <h1>My favorites</h1>
      {error && <p className="error">{error}</p>}
      {favorites.length === 0 && !error && <p>You have no favorites yet.</p>}

      {favorites.map((fav) => (
        <div key={fav._id}>
          {fav.listing ? (
            <>
              <h3>{fav.listing.title}</h3>
              <p>
                {fav.listing.type} in {fav.listing.city}, price {fav.listing.price}
              </p>
              <Link to={`/listings/${fav.listing._id}`}>Book</Link>{" "}
              <button onClick={() => handleRemove(fav.listing._id)}>Remove</button>
            </>
          ) : (
            <p>Listing removed</p>
          )}
        </div>
      ))}
      <p><Link to="/listings">See all listings</Link></p>
    </div>
  );
}
