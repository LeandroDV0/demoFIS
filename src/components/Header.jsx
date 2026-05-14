import React from "react";

export default function Header({ bookCount, onOpenModal }) {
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
    </header>
  );
}
