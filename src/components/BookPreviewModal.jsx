import Modal from "./Modal.jsx";

export default function BookPreviewModal({ book, onClose, onDelete }) {
  return (
    <Modal onClose={onClose} className="preview-modal">
      <div className="modal-header">
        <h2>Detalles del libro</h2>
        <button type="button" className="modal-close" onClick={onClose}>
          ×
        </button>
      </div>
      <div className="preview-modal-content">
        <div className="preview-modal-cover">
          {book.imagen ? (
            <img src={book.imagen} alt={`Portada de ${book.titulo}`} />
          ) : (
            <div className="cover-placeholder">Sin portada</div>
          )}
        </div>
        <div className="preview-modal-info">
          <h2>{book.titulo}</h2>
          <p className="preview-author">{book.autor}</p>
          <div className="preview-details">
            <div className="detail-row">
              <strong>Categoría:</strong>
              <span>{book.categoria || "N/A"}</span>
            </div>
            <div className="detail-row">
              <strong>Estado:</strong>
              <span className={`status-badge ${book.estado}`}>
                {book.estado === "leido" ? "Leído" : "Pendiente"}
              </span>
            </div>
            <div className="detail-row">
              <strong>Puntaje:</strong>
              <span>{book.puntaje}/5</span>
            </div>
          </div>
          {onDelete && (
            <button
              className="delete-btn"
              onClick={() => {
                onDelete(book.id);
                onClose();
              }}
            >
              🗑️ Eliminar libro
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
