import { Navigate } from "react-router-dom";

export default function LibrarianRoute({ children }) {
  try {
    const user = JSON.parse(window.localStorage.getItem("user") || "null");
    return user?.role === "LIBRARIAN" ? children : <Navigate to="/" replace />;
  } catch {
    return <Navigate to="/" replace />;
  }
}
