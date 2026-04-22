const express = require("express");
const cors = require("cors");
const pg = require("pg");
const env = require("dotenv");
const axios = require("axios");

const app = express();
app.use(cors());
app.use(express.json());
env.config();

const db = new pg.Client({
  user: process.env.PG_USER,
  host: process.env.PG_HOST,
  database: process.env.PG_DATABASE,
  password: process.env.PG_PASSWORD,
  port: process.env.PG_PORT,
});

db.connect();

// ROUTES
app.post("/api/books", CreateItem);
app.get("/api/books", ReadItem);
app.get("/api/books/:id", ReadItem);
app.get("/api/cover/:isbn", getCoverUrl);
app.put("/api/books/:id", UpdateItem);
app.put("/api/books/:id/rating", UpdateRating);
app.delete("/api/books/:id", DeleteItem);

const cache = {};

async function getCoverUrl(req, res) {
  const isbn = req.params.isbn;

  // 1. Cache nur nutzen wenn gültig
  if (cache[isbn] && cache[isbn].startsWith("http")) {
    return res.send(cache[isbn]);
  }

  try {
    const response = await axios.get(
      `https://bookcover.longitood.com/bookcover/${isbn}`,
      console.log("Cover API Anfrage für ISBN:", isbn),
    );

    const url = response.data?.url;

    // 2. nur cachen wenn URL gültig ist
    if (url && url.startsWith("http")) {
      cache[isbn] = url;
      return res.send(url);
    }

    return res.send("");
  } catch (err) {
    console.log("Cover API Fehler:", err.message);

    // ❌ NICHT cachen!
    return res.send("");
  }
}

//
// ➕ CREATE
//
async function CreateItem(req, res) {
  const { title, content, author, isbn } = req.body;

  try {
    const result = await db.query(
      `INSERT INTO books (title, content, author, isbn)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [title, content, author, isbn],
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Fehler beim Erstellen" });
  }
}

//
// 📖 READ
//
async function ReadItem(req, res) {
  const { id } = req.params;

  try {
    if (id) {
      const result = await db.query("SELECT * FROM books WHERE id = $1", [id]);
      res.json(result.rows[0]);
    } else {
      const result = await db.query("SELECT * FROM books ORDER BY id DESC");
      res.json(result.rows);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Fehler beim Lesen" });
  }
}

//
// ✏️ UPDATE (BOOK)
//
async function UpdateItem(req, res) {
  const { id } = req.params;
  const { title, content, author, isbn } = req.body;

  try {
    const result = await db.query(
      `UPDATE books
       SET title = $1,
           content = $2,
           author = $3,
           isbn = $4
       WHERE id = $5
       RETURNING *`,
      [title, content, author, isbn, id],
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Fehler beim Updaten" });
  }
}

//
// ⭐ UPDATE RATING
//
async function UpdateRating(req, res) {
  const { id } = req.params;
  const { rating } = req.body;

  try {
    const result = await db.query(
      `UPDATE books
       SET rating = $1
       WHERE id = $2
       RETURNING *`,
      [rating, id],
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Fehler beim Rating" });
  }
}

//
// ❌ DELETE
//
async function DeleteItem(req, res) {
  const { id } = req.params;

  try {
    const result = await db.query(
      "DELETE FROM books WHERE id = $1 RETURNING *",
      [id],
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Fehler beim Löschen" });
  }
}

app.listen(5000, () => console.log("Server läuft auf Port 5000"));
