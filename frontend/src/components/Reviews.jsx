import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../config.js";

export default function Reviews({ listingId }) {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({ rating: 5, comment: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadReviews = async () => {
    try {
      const res = await fetch(`${API_URL}/reviews/listing/${listingId}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.message);
        return;
      }
      setReviews(data);
    } catch {
      setError("Could not reach the server");
    }
  };

  useEffect(() => {
    loadReviews();
  }, [listingId]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ listing: listingId, rating: form.rating, comment: form.comment }),
      });
      // an expired or invalid token sends the user back to the login page
      if (res.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.message);
        return;
      }
      setMessage("Thank you for your review!");
      setForm({ rating: 5, comment: "" });
      loadReviews();
    } catch {
      setError("Could not reach the server");
    }
  };

  // the average of all ratings, with one decimal
  const average =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  return (
    <div>
      <h2>Reviews</h2>
      {average ? (
        <p>Average rating: {average} / 5 ({reviews.length} review(s))</p>
      ) : (
        <p>No reviews yet.</p>
      )}

      {user && user.role === "traveler" && (
        <form onSubmit={handleSubmit}>
          <select name="rating" value={form.rating} onChange={handleChange}>
            <option value="5">5 - Excellent</option>
            <option value="4">4 - Very good</option>
            <option value="3">3 - Good</option>
            <option value="2">2 - Poor</option>
            <option value="1">1 - Bad</option>
          </select>
          <textarea
            name="comment"
            placeholder="Your comment"
            value={form.comment}
            onChange={handleChange}
          />
          <button type="submit">Post review</button>
        </form>
      )}

      {error && <p className="error">{error}</p>}
      {message && <p>{message}</p>}

      {reviews.map((review) => (
        <div key={review._id}>
          <h3>{review.rating} / 5 by {review.traveler ? review.traveler.name : "Deleted user"}</h3>
          {review.comment && <p>{review.comment}</p>}
          <p>{review.createdAt.slice(0, 10)}</p>
        </div>
      ))}
    </div>
  );
}
