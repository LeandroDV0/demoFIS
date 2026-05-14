import Modal from "./Modal.jsx";

export default function BookForm({
  titulo,
  autor,
  categoria,
  estado,
  puntaje,
  onTituloChange,
  onAutorChange,
  onCategoriaChange,
  onEstadoChange,
  onPuntajeChange,
  onImageChange,
  onSubmit,
  onClose,
}) {
  return (
    <Modal onClose={onClose}>
      <div className="modal-header">
        <h2>Agregar nuevo libro</h2>
        <button type="button" className="modal-close" onClick={onClose}>
          ×
        </button>
      </div>
      <form onSubmit={onSubmit} className="book-form">
        <label>
          Portada:
          <input type="file" accept="image/*" onChange={onImageChange} />
        </label>
        <label>
          Título:
          <input
            type="text"
            value={titulo}
            onChange={onTituloChange}
            placeholder="Ej. Cien años de soledad"
          />
        </label>
        <label>
          Autor:
          <input
            type="text"
            value={autor}
            onChange={onAutorChange}
            placeholder="Ej. Gabriel García Márquez"
          />
        </label>
        <label>
          Categoría:
          <input
            type="text"
            value={categoria}
            onChange={onCategoriaChange}
            placeholder="Ej. Ficción, Ciencia Ficción, Novela..."
          />
        </label>
        <label>
          Estado:
          <select value={estado} onChange={onEstadoChange}>
            <option value="pendiente">Pendiente</option>
            <option value="leido">Leído</option>
          </select>
        </label>
        <label>
          Puntaje:
          <input
            type="number"
            min="1"
            max="5"
            value={puntaje}
            onChange={onPuntajeChange}
          />
        </label>
        <button type="submit">Agregar libro</button>
      </form>
    </Modal>
  );
}
