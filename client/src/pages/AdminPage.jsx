import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

export default function AdminPage() {
  const [tab, setTab] = useState("requests");
  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = window.localStorage.getItem("token");
    Promise.all([
      fetch(`${API_URL}/borrow-requests`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      fetch(`${API_URL}/bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ])
      .then(async ([requestResponse, bookingResponse]) => {
        const requestData = await requestResponse.json();
        const bookingData = await bookingResponse.json();
        if (!requestResponse.ok) throw new Error(requestData.message || "Could not load requests.");
        if (!bookingResponse.ok) throw new Error(bookingData.message || "Could not load bookings.");
        setRequests(requestData);
        setBookings(bookingData);
      })
      .catch((loadError) => setError(loadError.message || "Could not load admin data."));
  }, []);

  const updateRequest = async (id, status) => {
    const token = window.localStorage.getItem("token");
    setError("");
    try {
      const response = await fetch(`${API_URL}/borrow-requests/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status,
          ...(status === "RETURNED" ? { returnDate: new Date().toISOString() } : {}),
        }),
      });
      const updated = await response.json();
      if (!response.ok) throw new Error(updated.message || "Could not update request.");
      setRequests((current) =>
        current.map((request) => request.id === id ? updated : request),
      );
    } catch (updateError) {
      setError(updateError.message || "Could not update request.");
    }
  };

  return (
    <section className="admin-shell">
      <div className="admin-heading">
        <div>
          <p className="eyebrow">LIBRARY MANAGEMENT</p>
          <h1>Admin dashboard</h1>
        </div>
        <div className="admin-tabs" role="tablist">
          <button type="button" className={tab === "requests" ? "active" : ""} onClick={() => setTab("requests")}>Borrow requests</button>
          <button type="button" className={tab === "bookings" ? "active" : ""} onClick={() => setTab("bookings")}>Bookings</button>
        </div>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}

      {tab === "requests" ? (
        <div className="admin-table">
          <div className="admin-row admin-row-header">
            <span>Member</span><span>Book</span><span>Status</span><span>Due / fine</span><span>Action</span>
          </div>
          {requests.map((request) => (
            <div className="admin-row" key={request.id}>
              <span>{request.user?.name}</span>
              <span>{request.book?.title}</span>
              <span>{request.status}</span>
              <span>{request.dueDate ? new Date(request.dueDate).toLocaleDateString() : "-"} / ${Number(request.fineAmount || 0).toFixed(2)}</span>
              <select
                value={request.status}
                onChange={(event) => updateRequest(request.id, event.target.value)}
                aria-label={`Update request ${request.id}`}
              >
                {["PENDING", "APPROVED", "REJECTED", "RETURNED", "OVERDUE", "CANCELLED"].map((status) =>
                  <option key={status} value={status}>{status}</option>,
                )}
              </select>
            </div>
          ))}
          {!requests.length && <p className="empty-state">No borrow requests.</p>}
        </div>
      ) : (
        <div className="admin-table">
          <div className="admin-row booking-row admin-row-header">
            <span>Member</span><span>Space</span><span>Time</span><span>Status</span>
          </div>
          {bookings.map((booking) => (
            <div className="admin-row booking-row" key={booking.id}>
              <span>{booking.user?.name}</span>
              <span>{booking.space?.name}</span>
              <span>{new Date(booking.startTime).toLocaleString()} - {new Date(booking.endTime).toLocaleTimeString()}</span>
              <span>{booking.status}</span>
            </div>
          ))}
          {!bookings.length && <p className="empty-state">No bookings.</p>}
        </div>
      )}
    </section>
  );
}
