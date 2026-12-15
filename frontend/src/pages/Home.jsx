import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";

export default function Home() {
  const [where, setWhere] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [adults, setAdults] = useState(1);
  const navigate = useNavigate();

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
          <input value={where} onChange={(e) => setWhere(e.target.value)} placeholder="City or destination" />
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