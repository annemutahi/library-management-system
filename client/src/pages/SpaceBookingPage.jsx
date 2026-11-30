import { useState } from "react";

export default function SpaceBookingPage() {
  const [space, setSpace] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    setMessage(`Space booked: ${space} on ${date}, ${startTime}–${endTime}`);
  };

  return (
    <section className="booking-shell">
      <form className="booking-card" onSubmit={handleSubmit}>
        <p className="eyebrow">YOUR QUIET CORNER</p>
        <h1>Book a space</h1>
        {message && <p className="form-success" role="status">{message}</p>}
        <label>Space
          <select value={space} onChange={(event) => setSpace(event.target.value)} required>
            <option value="">Choose a space</option>
            <option value="Reading Room">Reading Room</option>
            <option value="Study Room">Study Room</option>
            <option value="Collaboration Room">Collaboration Room</option>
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
