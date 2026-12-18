import { useState, useEffect } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { API_URL } from "../config.js";

export default function Home() {
  const [where, setWhere] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [adults, setAdults] = useState(1);
  const [cities, setCities] = useState([]);
  const navigate = useNavigate();

  // load the listings once and keep each city only one time, in A to Z order
  useEffect(() => {
    fetch(`${API_URL}/listings`)
      .then((res) => res.json())
      .then((data) => {
        const names = data.map((listing) => listing.city.trim()).filter(Boolean);
        // Cairo and cairo count as the same city
        const seen = new Map();
        names.forEach((name) => {
          if (!seen.has(name.toLowerCase())) seen.set(name.toLowerCase(), name);
        });
        setCities([...seen.values()].sort((a, b) => a.localeCompare(b)));
      })
      .catch(() => setCities([]));
  }, []);

  // not logged in: show the login page first
  if (!localStorage.getItem("token")) {
    return <Navigate to="/login" replace />;
  }

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (where) params.set("city", where);
    if (maxPrice) params.set("maxPrice", maxPrice);
    params.set("guests", adults);
    navigate(`/listings?${params.toString()}`);
  };

  return (
    <div className="home">
      <h1 id="project-name">Bookaway</h1>
      <p className="tagline">Stays and experiences, booked in one place</p>
      <form className="search-bar" onSubmit={handleSearch}>
        <label>
          Where
          <select value={where} onChange={(e) => setWhere(e.target.value)}>
            <option value="">All cities</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </label>
        <label>
          Max price per night
          <input type="number" min="0" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Any price" />
        </label>
        <label>
          Adults
          <input type="number" min="1" value={adults} onChange={(e) => setAdults(e.target.value)} />
        </label>
        <button type="submit">Search</button>
      </form>
    </div>
  );
}