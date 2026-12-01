import { Route, Routes } from "react-router-dom";
import BookDetail from "./pages/BookDetail.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import SpaceBookingPage from "./pages/SpaceBookingPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import LibrarianRoute from "./components/LibrarianRoute.jsx";
import { ReadingListProvider } from "./context/ReadingListContext.jsx";
import { Link } from "react-router-dom";

export default function App() {
  return (
    <ReadingListProvider>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/spaces"
            element={<ProtectedRoute><SpaceBookingPage /></ProtectedRoute>}
          />
          <Route
            path="/admin"
            element={<ProtectedRoute><LibrarianRoute><AdminPage /></LibrarianRoute></ProtectedRoute>}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </ReadingListProvider>
  );
}

function NotFound() {
  return (
    <section className="message-panel">
      <h1>Page not found</h1>
      <p>That page isn’t in our collection.</p>
      <Link to="/">Return to the book collection</Link>
    </section>
  );
}
