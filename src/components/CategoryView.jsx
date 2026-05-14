import { useState } from "react";
import BookList from "./BookList.jsx";

export default function CategoryView({
  categories,
  booksByCategory,
  onPreview,
  onDeleteCategory,
}) {
  const [expandedCategory, setExpandedCategory] = useState(null);

  const toggleCategory = (category) => {
    setExpandedCategory(expandedCategory === category ? null : category);
  };

  return (
    <div className="category-view">
      {categories.map((category) => {
        const books = booksByCategory[category];
        const hasBooks = books.length > 0;

        return (
          <div key={category} className="category-section">
            <div
              className={`category-header ${expandedCategory === category ? "expanded" : ""}`}
              onClick={() => hasBooks && toggleCategory(category)}
            >
              <button
                className="category-toggle"
                onClick={(e) => {
                  e.stopPropagation();
                  hasBooks && toggleCategory(category);
                }}
                disabled={!hasBooks}
              >
                {hasBooks ? (expandedCategory === category ? "▼" : "▶") : "○"}
              </button>
              <h2 className="category-title">{category}</h2>
              <span className="category-count">
                ({books.length} {books.length === 1 ? "libro" : "libros"})
              </span>
              {hasBooks && expandedCategory === category && (
                <button
                  className="delete-category-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (
                      window.confirm(
                        `¿Eliminar todos los libros de "${category}"?`,
                      )
                    ) {
                      onDeleteCategory(category);
                    }
                  }}
                  title="Eliminar todos los libros de esta categoría"
                >
                  🗑️
                </button>
              )}
            </div>

            {expandedCategory === category && hasBooks && (
              <div className="category-books">
                <BookList books={books} onPreview={onPreview} />
              </div>
            )}

            {!hasBooks && (
              <div className="category-empty">
                <p>No hay libros en esta categoría</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
