import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Listings from './pages/Listings.jsx'
import MyListings from './pages/MyListings.jsx'
import BookListing from './pages/BookListing.jsx'
import MyBookings from './pages/MyBookings.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/listings" element={<Listings />} />
      <Route path="/my-listings" element={<MyListings />} />
      <Route path="/listings/:id" element={<BookListing />} />
      <Route path="/my-bookings" element={<MyBookings />} />
    </Routes>
  )
}
