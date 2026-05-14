import React from "react";

export default function CategoryView({
  categories,
  books,
  onSelectCategory,
}) {
  const getCategoryBookCount = (categoryName) => {
    return books.filter(
      (b) => (b.categoria || "Sin categoría") === categoryName
    ).length;
  };

  return (
    <section className="category-view">
      <h2>Categorías</h2>
      {categories.length === 0 ? (
        <p>No hay categorías disponibles. Agrega un libro para crear una.</p>
      ) : (
        <div className="categories-grid">
          {categories.map((categoryName) => {
            const bookCount = getCategoryBookCount(categoryName);
            return (
              <div
                key={categoryName}
                className="category-card"
                onClick={() => onSelectCategory(categoryName)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    onSelectCategory(categoryName);
                  }
                }}
              >
                <div className="category-card-icon">📚</div>
                <h3>{categoryName}</h3>
                <p className="book-count">
                  {bookCount} {bookCount === 1 ? "libro" : "libros"}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
