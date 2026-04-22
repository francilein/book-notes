import React from "react";
import "./Bookcard.css";
import StarRating from "./StarRating.jsx";

function BookCard(props) {
  return (
    <div className="book-card">
      <img
        className="photo"
        src={`http://localhost:5000/api/cover/${props.book.isbn}`}
        alt={props.book.title}
      />

      <div className="book-info">
        <h3>{props.book.title}</h3>
        <p>{props.book.author}</p>
        <p>{props.book.content}</p>

        {/* ⭐ Rating */}
        <StarRating
          rating={props.rating}
          onRate={(value) => props.onRate(props.book.id, value)}
        />

        {/* ✏️ EDIT BUTTON */}
        <button onClick={() => props.onEdit(props.book)}>Edit</button>

        {/* ❌ DELETE BUTTON */}
        <button onClick={() => props.onDelete(props.book.id)}>Delete</button>
      </div>
    </div>
  );
}

export default BookCard;
