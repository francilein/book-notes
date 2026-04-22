import { useState } from "react";

export default function StarRating({ rating = 0, onRate }) {
  const [hoverValue, setHoverValue] = useState(0);

  return (
    <div style={{ display: "flex", gap: "5px", cursor: "pointer" }}>
      {[1, 2, 3, 4, 5].map((star) => {
        const isActive = hoverValue ? star <= hoverValue : star <= rating;

        return (
          <span
            key={star}
            style={{
              fontSize: "22px",
              color: isActive ? "gold" : "#ccc",
              transition: "0.2s",
            }}
            onClick={() => onRate(star)}
            onMouseEnter={() => setHoverValue(star)}
            onMouseLeave={() => setHoverValue(0)}
          >
            ★
          </span>
        );
      })}
    </div>
  );
}
