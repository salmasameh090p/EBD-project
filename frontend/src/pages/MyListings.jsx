import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const API = "http://localhost:3000/api/listings";
const emptyForm = { type: "stay", title: "", description: "", city: "", price: "", date: "", capacity: "" };

export default function MyListings() {
  const [listings, setListings] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null); // null means we are adding
  const [error, setError] = useState("");
  const token = localStorage.getItem("token");

  const loadListings = async () => {
    const res = await fetch(API);
    const data = await res.json();
    // the middle part of the token holds our user id
    const myId = JSON.parse(atob(token.split(".")[1])).id;
    setListings(data.filter((listing) => listing.host === myId));
  };

  useEffect(() => {
    if (token) loadListings();
  }, []);

  if (!token) {
    return <p>Please <Link to="/login">log in</Link> to manage your listings.</p>;
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const res = await fetch(editId ? `${API}/${editId}` : API, {
      method: editId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.message);
      return;
    }
    resetForm();
    loadListings();
  };

  const handleEdit = (listing) => {
    setEditId(listing._id);
    setForm({
      type: listing.type,
      title: listing.title,
      description: listing.description || "",
      city: listing.city,
      price: listing.price,
      date: listing.date ? listing.date.slice(0, 10) : "",
      capacity: listing.capacity,
    });
  };

  const handleDelete = async (id) => {
    setError("");
    const res = await fetch(`${API}/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.message);
      return;
    }
    if (id === editId) resetForm();
    loadListings();
  };

  return (
    <div className="auth-card">
      <h1>My listings</h1>
      <form onSubmit={handleSubmit}>
        <select name="type" value={form.type} onChange={handleChange}>
          <option value="stay">Stay</option>
          <option value="tour">Tour</option>
          <option value="event">Event</option>
        </select>
        <input name="title" placeholder="Title" value={form.title} onChange={handleChange} />
        <input name="description" placeholder="Description" value={form.description} onChange={handleChange} />
        <input name="city" placeholder="City" value={form.city} onChange={handleChange} />
        <input name="price" type="number" min="0" placeholder="Price" value={form.price} onChange={handleChange} />
        <input name="date" type="date" value={form.date} onChange={handleChange} />
        <input name="capacity" type="number" min="1" placeholder="Capacity" value={form.capacity} onChange={handleChange} />
        <button type="submit">{editId ? "Save changes" : "Add listing"}</button>
        {editId && <button type="button" onClick={resetForm}>Cancel</button>}
      </form>
      {error && <p className="error">{error}</p>}

      {listings.map((listing) => (
        <div key={listing._id}>
          <h3>{listing.title}</h3>
          <p>{listing.type} in {listing.city}, price {listing.price}, capacity {listing.capacity}</p>
          <button onClick={() => handleEdit(listing)}>Edit</button>{" "}
          <button onClick={() => handleDelete(listing._id)}>Delete</button>
        </div>
      ))}
      <p><Link to="/listings">See all listings</Link></p>
    </div>
  );
}
