import React from "react";

export default function Filters({
  searchTerm,
  filterStatus,
  sortBy,
  onSearchChange,
  onStatusChange,
  onSortChange,
}) {
  return (
    <div className="filters-row">
      <label>
        Buscar:
        <input
          value={searchTerm}
          onChange={onSearchChange}
          placeholder="Título o autor"
        />
      </label>
      <label>
        Estado:
        <select value={filterStatus} onChange={onStatusChange}>
          <option value="all">Todos</option>
          <option value="pendiente">Pendientes</option>
          <option value="leido">Leídos</option>
        </select>
      </label>
      <label>
        Ordenar:
        <select value={sortBy} onChange={onSortChange}>
          <option value="newest">Más recientes</option>
          <option value="title">Título</option>
          <option value="author">Autor</option>
          <option value="rating">Puntaje</option>
        </select>
      </label>
    </div>
  );
}
