import React from "react";

export default function Header({
  bookCount,
  onOpenModal,
  currentView,
  selectedCategory,
  onViewChange,
  onBackClick,
}) {
  return (
    <header>
      <div className="header-top">
        <div>
          <h1>Mi Biblioteca</h1>
          <p>Administra tus libros desde un solo lugar.</p>
        </div>
        <div className="header-actions">
          <span className="collection-info">Libros: {bookCount}</span>
          <button
            type="button"
            className="open-modal-button"
            onClick={onOpenModal}
          >
            Agregar libro
          </button>
        </div>
      </div>

      <div className="view-navigation">
        {currentView === "category-detail" && onBackClick && (
          <button
            type="button"
            className="nav-button back-button"
            onClick={onBackClick}
          >
            ← Volver a categorías
          </button>
        )}
        <div className="view-tabs">
          <button
            type="button"
            className={`view-tab ${currentView === "general" ? "active" : ""}`}
            onClick={() => onViewChange("general")}
          >
            General
          </button>
          <button
            type="button"
            className={`view-tab ${currentView === "categories" ? "active" : ""}`}
            onClick={() => onViewChange("categories")}
          >
            Categorías
          </button>
        </div>
      </div>
      {selectedCategory && currentView === "category-detail" && (
        <div className="category-header-info">
          <p>Viendo libros de: <strong>{selectedCategory}</strong></p>
        </div>
      )}
    </header>
  );
}
