import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext.jsx";

const API_URL = import.meta.env.VITE_API_URL;

export default function BookDetail() {
  const { id } = useParams();
  const { addBook, removeBook, readingList } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [borrowMessage, setBorrowMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setBook(null);
    setLoading(true);
    setError("");

    async function loadBook() {
      try {
        const response = await fetch(`${API_URL}/books/${encodeURIComponent(id)}`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(response.status === 404
            ? "We couldn’t find that book."
            : `Could not load this book (${response.status}).`);
        }
        setBook(await response.json());
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          setError(fetchError.message || "Could not load this book.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBook();
    return () => controller.abort();
  }, [id]);

  const submitBorrowRequest = async (event) => {
    event.preventDefault();
    setBorrowMessage("");
    setError("");
    const token = window.localStorage.getItem("token");
    if (!token) {
      setError("Log in before requesting a book.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/borrow-requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookId: book.id,
          dueDate: new Date(`${dueDate}T23:59:59`).toISOString(),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not submit the request.");
      setBorrowMessage("Borrow request submitted.");
    } catch (submitError) {
      setError(submitError.message || "Could not submit the request.");
    }
  };

  if (loading) return <p className="message-panel" role="status">Loading book…</p>;
  if (error) {
    return (
      <section className="message-panel error-message" role="alert">
        <p>{error}</p>
        <Link to="/">Back to all books</Link>
      </section>
    );
  }

  return (
    <div className="detail-shell">
      <Link className="back-link" to="/">← Back to the collection</Link>
      <article className="detail-card">
        <div className="detail-art" aria-hidden="true">
          <span className="detail-art-label">A GOOD BOOK<br />IS A GOOD<br />COMPANION.</span>
        </div>
        <div className="detail-copy">
          <p className="eyebrow">{book.genre?.name || "FROM THE COLLECTION"}</p>
          <h1>{book.title}</h1>
          <p className="detail-author">by {book.author}</p>
          <div className="detail-rule" />
          <dl className="book-facts">
            <div><dt>Published</dt><dd>{book.publicationYear}</dd></div>
            <div><dt>ISBN</dt><dd>{book.isbn}</dd></div>
            <div><dt>Copies</dt><dd>{book.totalCopies}</dd></div>
          </dl>
          <p className="detail-note">Take your time. The best stories stay with us.</p>
          <button
            type="button"
            className="reading-list-button"
            onClick={() => readingList.some((item) => item.id === book.id)
              ? removeBook(book.id)
              : addBook(book)}
          >
            {readingList.some((item) => item.id === book.id) ? "Remove from reading list" : "Add to reading list"}
          </button>
          {window.localStorage.getItem("token") && (
            <form className="borrow-request-form" onSubmit={submitBorrowRequest}>
              {borrowMessage && <p className="form-success" role="status">{borrowMessage}</p>}
              {error && <p className="form-error" role="alert">{error}</p>}
              <label>Requested due date
                <input
                  type="date"
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                  required
                />
              </label>
              <button type="submit" className="reading-list-button">Request from reading list</button>
            </form>
          )}
        </div>
      </article>
    </div>
  );
}
