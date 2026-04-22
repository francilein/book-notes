import { useEffect, useState } from "react";
import axios from "axios";
import BookCard from "./BookCard.jsx";
import "./App.css";

function App() {
  const [data, setData] = useState([]);

  const [form, setForm] = useState({
    title: "",
    author: "",
    content: "",
    isbn: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadBooks();
  }, []);

  // ➕ CREATE
  const handleAdd = async () => {
    try {
      await axios.post("http://localhost:5000/api/books", form);

      setForm({ title: "", author: "", content: "", isbn: "" });
      setShowForm(false);

      await loadBooks(); // ✅ reload korrekt
    } catch (err) {
      console.error(err);
    }
  };

  // ❌ DELETE
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this book?",
    );
    if (!confirmed) return;

    try {
      await axios.delete(`http://localhost:5000/api/books/${id}`);
      setData((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // ✏️ EDIT START
  const handleEdit = (book) => {
    setShowForm(true);
    setForm({
      title: book.title,
      author: book.author,
      content: book.content,
      isbn: book.isbn,
    });
    setEditingId(book.id);
  };

  const handleUpdate = async () => {
    try {
      await axios.put(`http://localhost:5000/api/books/${editingId}`, form);

      setEditingId(null);
      setForm({ title: "", author: "", content: "", isbn: "" });
      setShowForm(false);

      await loadBooks(); // ✅ reload korrekt
    } catch (err) {
      console.error(err);
    }
  };
  const loadBooks = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/books");

      const booksWithCovers = await Promise.all(
        res.data.map(async (book) => {
          try {
            const coverRes = await axios.get(
              `http://localhost:5000/api/cover/${book.isbn}`,
            );

            return {
              ...book,
              image: coverRes.data?.url || "",
            };
          } catch {
            return { ...book, image: "" };
          }
        }),
      );

      setData(booksWithCovers);
    } catch (err) {
      console.error(err);
    }
  };

  // ⭐ RATING
  const handleRating = async (id, rating) => {
    const res = await axios.put(
      `http://localhost:5000/api/books/${id}/rating`,
      { rating },
    );

    setData((prev) => prev.map((b) => (b.id === id ? res.data : b)));
  };

  return (
    <div>
      <h1>Books I've read</h1>
      <button className="add-button" onClick={() => setShowForm(!showForm)}>
        +
      </button>
      {showForm && (
        <div className="form-card">
          <h3 className="form-title">
            {editingId ? "Edit Book" : " Add Book"}
          </h3>

          <div className="form-grid">
            <input
              className="form-input"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />

            <input
              className="form-input"
              placeholder="Author"
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
            />

            <input
              className="form-input"
              placeholder="ISBN"
              value={form.isbn}
              onChange={(e) => setForm({ ...form, isbn: e.target.value })}
            />

            <textarea
              className="form-textarea"
              placeholder="Description"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </div>

          <button
            className={`form-button ${editingId ? "edit" : "add"}`}
            onClick={editingId ? handleUpdate : handleAdd}
          >
            {editingId ? "Update Book" : "Add Book"}
          </button>
        </div>
      )}
      <div className="book-grid">
        {/* 📚 LIST */}
        {data &&
          data.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              title={book.title}
              author={book.author}
              description={book.content}
              isbn={book.isbn}
              image={book.image}
              onDelete={handleDelete}
              onEdit={handleEdit}
              onRate={handleRating}
              rating={book.rating}
            />
          ))}
      </div>
    </div>
  );
}

export default App;
