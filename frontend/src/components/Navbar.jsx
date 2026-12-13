import { Navigate } from "react-router-dom";

// pages that need a user redirect to the login page when there is no token
export default function ProtectedRoute({ children }) {
  if (!localStorage.getItem("token")) {
    return <Navigate to="/login" replace />;
  }
  return children;
}