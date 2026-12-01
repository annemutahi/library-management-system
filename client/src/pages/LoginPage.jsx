import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext.jsx";

const API_URL = import.meta.env.VITE_API_URL;

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { mergeGuestReadingList } = useReadingList();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Login failed.");
      const token = data.accessToken || data.token;
      if (!token) throw new Error("No authentication token was returned.");
      window.localStorage.setItem("token", token);
      window.localStorage.setItem("user", JSON.stringify(data.user || {}));
      mergeGuestReadingList(data.user?.id || data.user?.email || email);
      navigate("/");
    } catch (submitError) {
      setError(submitError.message || "Login failed.");
    }
  };

  return (
    <section className="auth-shell">
      <form className="auth-card" onSubmit={handleSubmit}>
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Log in</h1>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label>Email
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label>Password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        <button type="submit">Log in</button>
        <p>New to Open Shelf? <Link to="/register">Create an account</Link></p>
      </form>
    </section>
  );
}
