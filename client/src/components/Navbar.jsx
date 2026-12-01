import { Link, useNavigate } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext.jsx";

export default function Navbar() {
  const { readingListCount } = useReadingList();
  const navigate = useNavigate();
  const token = window.localStorage.getItem("token");
  let user = null;
  try {
    user = JSON.parse(window.localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  const logout = () => {
    window.localStorage.removeItem("token");
    window.localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="Library home">
        <span className="brand-mark" aria-hidden="true">L</span>
        <span>Open Shelf</span>
      </Link>
      <nav className="header-nav" aria-label="Main navigation">
        <Link to="/">Books</Link>
        {token && <Link to="/spaces">Book a space</Link>}
        {user?.role === "LIBRARIAN" && <Link to="/admin">Admin</Link>}
        <span className="reading-count">Reading List ({readingListCount})</span>
        {token
          ? <button type="button" className="nav-button" onClick={logout}>Log out</button>
          : <Link to="/login">Log in</Link>}
      </nav>
    </header>
  );
}
