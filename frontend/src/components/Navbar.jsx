import { Link, useNavigate, useLocation } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  useLocation(); // makes the bar read the user again after every page change
  const token = localStorage.getItem("token");
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/">Bookaway</Link>
      <Link to="/listings">Listings</Link>
      {token && user ? (
        <>
          {user.role === "host" && <Link to="/my-listings">My listings</Link>}
          {user.role === "traveler" && <Link to="/my-bookings">My bookings</Link>}
          {user.role === "traveler" && <Link to="/my-favorites">My favorites</Link>}
          <span className="navbar-user">{user.name}</span>
          <button onClick={handleLogout}>Log out</button>
        </>
      ) : (
        <>
          <Link to="/login">Log in</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  );
}