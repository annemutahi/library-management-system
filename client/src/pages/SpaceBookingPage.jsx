import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

export default function SpaceBookingPage() {
  const [space, setSpace] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [spaces, setSpaces] = useState([]);

  useEffect(() => {
    const token = window.localStorage.getItem("token");
    fetch(`${API_URL}/bookings/spaces`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Could not load spaces.");
        setSpaces(data);
      })
      .catch((loadError) => setError(loadError.message || "Could not load spaces."));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    const startTimeValue = new Date(`${date}T${startTime}:00`);
    const endTimeValue = new Date(`${date}T${endTime}:00`);

    try {
      const token = window.localStorage.getItem("token");
      const response = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          spaceId: Number(space),
          startTime: startTimeValue.toISOString(),
          endTime: endTimeValue.toISOString(),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not book the space.");
      setMessage("Your space booking was submitted.");
    } catch (submitError) {
      setError(submitError.message || "Could not book the space.");
    }
  };

  return (
    <section className="booking-shell">
      <form className="booking-card" onSubmit={handleSubmit}>
        <p className="eyebrow">YOUR QUIET CORNER</p>
        <h1>Book a space</h1>
        {message && <p className="form-success" role="status">{message}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <label>Space
          <select value={space} onChange={(event) => setSpace(event.target.value)} required>
            <option value="">Choose a space</option>
            {spaces.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </label>
        <label>Date
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
        </label>
        <div className="time-fields">
          <label>Start time
            <input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} required />
          </label>
          <label>End time
            <input type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} required />
          </label>
        </div>
        <button type="submit">Book space</button>
      </form>
    </section>
  );
}
