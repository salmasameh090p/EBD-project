import { useState, useEffect } from "react";
import { API_URL } from "../config.js";

const API = `${API_URL}/favorites`;

export default function FavoriteButton({ listingId }) {
  const token = localStorage.getItem("token");
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }
  const isTraveler = token && user && user.role === "traveler";

  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  // find out if this listing is already one of the traveler's favorites
  useEffect(() => {
    if (!isTraveler) return;
    fetch(`${API}/mine`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setSaved(data.some((fav) => fav.listing && fav.listing._id === listingId));
        }
      })
      .catch(() => {});
  }, [listingId]);

  // visitors and hosts do not see the button
  if (!isTraveler) return null;

  const handleClick = async () => {
    setError("");
    try {
      const res = saved
        ? await fetch(`${API}/${listingId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          })
        : await fetch(API, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ listing: listingId }),
          });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message);
        return;
      }
      setSaved(!saved);
    } catch {
      setError("Could not reach the server");
    }
  };

  return (
    <>
      <button onClick={handleClick}>
        {saved ? "Remove from favorites" : "Add to favorites"}
      </button>
      {error && <p className="error">{error}</p>}
    </>
  );
}
