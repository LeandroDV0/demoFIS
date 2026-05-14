import React from "react";

export default function BookList({ books, onPreview }) {
  return (
    <section className="book-list">
      <h2>Libros en mi colección</h2>
      {books.length === 0 ? (
        <p>No hay libros que coincidan con los filtros.</p>
      ) : (
        <ul>
          {books.map((libro) => (
            <li key={libro.id} className="book-card-compact">
              <div className="book-cover-compact">
                {libro.imagen ? (
                  <img src={libro.imagen} alt={`Portada de ${libro.titulo}`} />
                ) : (
                  <div className="cover-placeholder">Sin portada</div>
                )}
              </div>
              <div className="book-compact-info">
                <h3>{libro.titulo}</h3>
                <p>{libro.autor}</p>
                <div className="book-card-actions">
                  <span className={`status-badge ${libro.estado}`}>
                    {libro.estado === "leido" ? "Leído" : "Pendiente"}
                  </span>
                  <button
                    type="button"
                    className="preview-button"
                    onClick={() => onPreview(libro)}
                  >
                    Ver detalles
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
