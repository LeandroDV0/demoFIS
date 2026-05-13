import { useEffect, useMemo, useState } from "react";

const BOOKS_KEY = "miColeccionLibros";
const USERS_KEY = "miColeccionUsuarios";
const SESSION_KEY = "miColeccionUsuarioActivo";

function getStoredUsers() {
  const stored = localStorage.getItem(USERS_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

function getStoredBooks() {
  const stored = localStorage.getItem(BOOKS_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

function getStoredSession() {
  const stored = localStorage.getItem(SESSION_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

function App() {
  const [users, setUsers] = useState(getStoredUsers);
  const [currentUser, setCurrentUser] = useState(getStoredSession);
  const [libros, setLibros] = useState(getStoredBooks);
  const [titulo, setTitulo] = useState("");
  const [autor, setAutor] = useState("");
  const [estado, setEstado] = useState("pendiente");
  const [puntaje, setPuntaje] = useState(3);
  const [imagen, setImagen] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pageTab, setPageTab] = useState("libros");
  const [currentPage, setCurrentPage] = useState(1);
  const [authUsername, setAuthUsername] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [registerMode, setRegisterMode] = useState(false);
  const [registerUsername, setRegisterUsername] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerRole, setRegisterRole] = useState("user");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [searchTerm, setSearchTerm] = useState("");
  const [previewBook, setPreviewBook] = useState(null);

  const itemsPerPage = 4;

  useEffect(() => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(BOOKS_KEY, JSON.stringify(libros));
  }, [libros]);

  useEffect(() => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
  }, [currentUser]);

  const handleLogin = (event) => {
    event.preventDefault();
    const user = users.find((item) => item.username === authUsername.trim());
    if (!user || user.password !== authPassword) {
      setAuthError("Usuario o contraseña incorrectos.");
      return;
    }
    setCurrentUser(user);
    setAuthUsername("");
    setAuthPassword("");
    setAuthError("");
    setPageTab("libros");
  };

  const handleRegister = (event) => {
    event.preventDefault();
    const username = registerUsername.trim();
    if (!username || !registerPassword) {
      setAuthError("Necesitas nombre de usuario y contraseña.");
      return;
    }
    if (users.some((item) => item.username === username)) {
      setAuthError("El nombre de usuario ya existe.");
      return;
    }

    const nuevoUsuario = {
      id: Date.now(),
      username,
      password: registerPassword,
      role: registerRole,
    };
    setUsers((prev) => [...prev, nuevoUsuario]);
    setCurrentUser(nuevoUsuario);
    setRegisterUsername("");
    setRegisterPassword("");
    setRegisterRole("user");
    setRegisterMode(false);
    setAuthError("");
    setPageTab("libros");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setPageTab("libros");
  };

  const currentUserBooks = useMemo(
    () => libros.filter((book) => book.ownerId === currentUser?.id),
    [libros, currentUser],
  );

  const filteredBooks = useMemo(() => {
    return currentUserBooks
      .filter((book) => {
        if (filterStatus === "all") return true;
        return book.estado === filterStatus;
      })
      .filter((book) => {
        if (!searchTerm.trim()) return true;
        const keyword = searchTerm.toLowerCase();
        return (
          book.titulo.toLowerCase().includes(keyword) ||
          book.autor.toLowerCase().includes(keyword)
        );
      })
      .slice()
      .sort((a, b) => {
        if (sortBy === "title") {
          return a.titulo.localeCompare(b.titulo);
        }
        if (sortBy === "author") {
          return a.autor.localeCompare(b.autor);
        }
        if (sortBy === "rating") {
          return b.puntaje - a.puntaje;
        }
        return b.id - a.id;
      });
  }, [currentUserBooks, filterStatus, searchTerm, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBooks.length / itemsPerPage),
  );
  const pageNumbers = Array.from(
    { length: totalPages },
    (_, index) => index + 1,
  );
  const currentBooks = filteredBooks.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, sortBy, searchTerm, currentUser]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      setImagen(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImagen(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const resetForm = (formElement) => {
    setTitulo("");
    setAutor("");
    setEstado("pendiente");
    setPuntaje(3);
    setImagen(null);
    if (formElement) formElement.reset();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!titulo.trim() || !autor.trim()) return;
    const nuevoLibro = {
      id: Date.now(),
      titulo: titulo.trim(),
      autor: autor.trim(),
      estado,
      puntaje,
      imagen,
      ownerId: currentUser.id,
      ownerName: currentUser.username,
    };
    setLibros((prevLibros) => [nuevoLibro, ...prevLibros]);
    resetForm(event.target);
    setCurrentPage(1);
    setIsModalOpen(false);
  };

  const addUser = (event) => {
    event.preventDefault();
    const username = registerUsername.trim();
    if (!username || !registerPassword) {
      setAuthError("Nombre de usuario y contraseña son obligatorios.");
      return;
    }
    if (users.some((item) => item.username === username)) {
      setAuthError("El nombre de usuario ya existe.");
      return;
    }
    const nuevoUsuario = {
      id: Date.now(),
      username,
      password: registerPassword,
      role: registerRole,
    };
    setUsers((prev) => [...prev, nuevoUsuario]);
    setRegisterUsername("");
    setRegisterPassword("");
    setRegisterRole("user");
    setAuthError("");
  };

  const deleteUser = (id) => {
    if (currentUser?.id === id) {
      setCurrentUser(null);
    }
    setUsers((prev) => prev.filter((item) => item.id !== id));
    if (pageTab === "usuarios") {
      setPageTab("libros");
    }
  };

  const toggleUserRole = (id) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === id
          ? { ...user, role: user.role === "admin" ? "user" : "admin" }
          : user,
      ),
    );
    if (currentUser?.id === id) {
      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              role: prev.role === "admin" ? "user" : "admin",
            }
          : prev,
      );
    }
  };

  if (!currentUser) {
    return (
      <div className="auth-page">
        <div className="auth-box">
          <h1>Bienvenido a tu biblioteca</h1>
          <p>Inicia sesión o crea una cuenta para gestionar tus libros.</p>

          {registerMode ? (
            <form onSubmit={handleRegister} className="auth-form">
              <label>
                Nuevo usuario:
                <input
                  type="text"
                  value={registerUsername}
                  onChange={(event) => setRegisterUsername(event.target.value)}
                  placeholder="Usuario"
                />
              </label>
              <label>
                Contraseña:
                <input
                  type="password"
                  value={registerPassword}
                  onChange={(event) => setRegisterPassword(event.target.value)}
                  placeholder="Contraseña"
                />
              </label>
              <label>
                Rol:
                <select
                  value={registerRole}
                  onChange={(event) => setRegisterRole(event.target.value)}
                >
                  <option value="user">Usuario</option>
                  <option value="admin">Administrador</option>
                </select>
              </label>
              <button type="submit">Crear cuenta</button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setRegisterMode(false);
                  setAuthError("");
                }}
              >
                Ir a login
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="auth-form">
              <label>
                Usuario:
                <input
                  type="text"
                  value={authUsername}
                  onChange={(event) => setAuthUsername(event.target.value)}
                  placeholder="Usuario"
                />
              </label>
              <label>
                Contraseña:
                <input
                  type="password"
                  value={authPassword}
                  onChange={(event) => setAuthPassword(event.target.value)}
                  placeholder="Contraseña"
                />
              </label>
              <button type="submit">Iniciar sesión</button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setRegisterMode(true);
                  setAuthError("");
                }}
              >
                Crear cuenta nueva
              </button>
            </form>
          )}

          {authError && <p className="auth-error">{authError}</p>}
        </div>
      </div>
    );
  }

  const userCount = users.length;
  const readBooks = currentUserBooks.filter(
    (book) => book.estado === "leido",
  ).length;
  const pendingBooks = currentUserBooks.filter(
    (book) => book.estado === "pendiente",
  ).length;

  return (
    <div className="app-container">
      <header>
        <div className="header-top">
          <div>
            <h1>Mi Biblioteca</h1>
            <p>
              Hola, {currentUser.username}. Administra tus libros y usuarios
              desde aquí.
            </p>
          </div>
          <div className="user-panel">
            <span>{currentUser.role.toUpperCase()}</span>
            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <div className="nav-tabs">
        <button
          type="button"
          className={pageTab === "libros" ? "active-tab" : ""}
          onClick={() => setPageTab("libros")}
        >
          Libros
        </button>
        <button
          type="button"
          className={pageTab === "usuarios" ? "active-tab" : ""}
          onClick={() => setPageTab("usuarios")}
        >
          Usuarios
        </button>
      </div>

      {pageTab === "libros" ? (
        <main>
          <div className="toolbar">
            <div className="toolbar-left">
              <button
                type="button"
                className="open-modal-button"
                onClick={() => setIsModalOpen(true)}
              >
                Agregar libro
              </button>
              <span className="collection-info">
                Mis libros: {currentUserBooks.length}
              </span>
            </div>
            <div className="shortcut-cards">
              <div className="small-card">
                <strong>{readBooks}</strong>
                <p>Leídos</p>
              </div>
              <div className="small-card">
                <strong>{pendingBooks}</strong>
                <p>Pendientes</p>
              </div>
            </div>
          </div>

          <div className="filters-row">
            <label>
              Buscar:
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Título o autor"
              />
            </label>
            <label>
              Estado:
              <select
                value={filterStatus}
                onChange={(event) => setFilterStatus(event.target.value)}
              >
                <option value="all">Todos</option>
                <option value="pendiente">Pendientes</option>
                <option value="leido">Leídos</option>
              </select>
            </label>
            <label>
              Ordenar:
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="newest">Más recientes</option>
                <option value="title">Título</option>
                <option value="author">Autor</option>
                <option value="rating">Puntaje</option>
              </select>
            </label>
          </div>

          <section className="book-list">
            <h2>Libros en mi colección</h2>
            {filteredBooks.length === 0 ? (
              <p>No hay libros que coincidan con los filtros.</p>
            ) : (
              <ul>
                {currentBooks.map((libro) => (
                  <li key={libro.id} className="book-card-compact">
                    <div className="book-cover-compact">
                      {libro.imagen ? (
                        <img
                          src={libro.imagen}
                          alt={`Portada de ${libro.titulo}`}
                        />
                      ) : (
                        <div className="cover-placeholder">Sin portada</div>
                      )}
                    </div>
                    <div className="book-compact-info">
                      <h3>{libro.titulo}</h3>
                      <button
                        type="button"
                        onClick={() => setPreviewBook(libro)}
                        className="preview-button"
                      >
                        Ver detalles
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {filteredBooks.length > itemsPerPage && (
              <div className="pagination">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  disabled={currentPage === 1}
                >
                  Anterior
                </button>
                {pageNumbers.map((page) => (
                  <button
                    key={page}
                    type="button"
                    className={page === currentPage ? "active" : ""}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  disabled={currentPage === totalPages}
                >
                  Siguiente
                </button>
              </div>
            )}
          </section>

          {previewBook && (
            <div className="modal-overlay" onClick={() => setPreviewBook(null)}>
              <div
                className="modal preview-modal"
                onClick={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  className="modal-close"
                  onClick={() => setPreviewBook(null)}
                >
                  ×
                </button>
                <div className="preview-modal-content">
                  <div className="preview-modal-cover">
                    {previewBook.imagen ? (
                      <img
                        src={previewBook.imagen}
                        alt={`Portada de ${previewBook.titulo}`}
                      />
                    ) : (
                      <div className="cover-placeholder">Sin portada</div>
                    )}
                  </div>
                  <div className="preview-modal-info">
                    <h2>{previewBook.titulo}</h2>
                    <p className="preview-author">{previewBook.autor}</p>
                    <div className="preview-details">
                      <div className="detail-row">
                        <strong>Estado:</strong>
                        <span className={`status-badge ${previewBook.estado}`}>
                          {previewBook.estado === "leido"
                            ? "Leído"
                            : "Pendiente"}
                        </span>
                      </div>
                      <div className="detail-row">
                        <strong>Puntaje:</strong>
                        <span>{previewBook.puntaje}/5</span>
                      </div>
                      <div className="detail-row">
                        <strong>Agregado por:</strong>
                        <span>{previewBook.ownerName}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      ) : (
        <main className="users-page">
          <section className="user-manager">
            <div className="user-manager-header">
              <div>
                <h2>Gestor de usuarios</h2>
                <p>Administra cuentas de acceso y roles.</p>
              </div>
              <div className="user-stats">Usuarios totales: {userCount}</div>
            </div>

            <div className="user-actions">
              <form onSubmit={addUser} className="user-form">
                <h3>Agregar usuario</h3>
                <label>
                  Usuario:
                  <input
                    type="text"
                    value={registerUsername}
                    onChange={(event) =>
                      setRegisterUsername(event.target.value)
                    }
                    placeholder="Usuario"
                  />
                </label>
                <label>
                  Contraseña:
                  <input
                    type="password"
                    value={registerPassword}
                    onChange={(event) =>
                      setRegisterPassword(event.target.value)
                    }
                    placeholder="Contraseña"
                  />
                </label>
                <label>
                  Rol:
                  <select
                    value={registerRole}
                    onChange={(event) => setRegisterRole(event.target.value)}
                  >
                    <option value="user">Usuario</option>
                    <option value="admin">Administrador</option>
                  </select>
                </label>
                <button type="submit">Crear usuario</button>
                {authError && <p className="auth-error">{authError}</p>}
              </form>
            </div>

            <table className="user-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Rol</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.username}</td>
                    <td>{user.role}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => toggleUserRole(user.id)}
                        className="small-button"
                      >
                        {user.role === "admin"
                          ? "Hacer usuario"
                          : "Hacer admin"}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteUser(user.id)}
                        className="small-button danger"
                        disabled={currentUser.id === user.id}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </main>
      )}

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h2>Agregar nuevo libro</h2>
              <button
                type="button"
                className="modal-close"
                onClick={() => setIsModalOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="book-form">
              <label>
                Portada:
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </label>
              <label>
                Título:
                <input
                  type="text"
                  value={titulo}
                  onChange={(event) => setTitulo(event.target.value)}
                  placeholder="Ej. Cien años de soledad"
                />
              </label>
              <label>
                Autor:
                <input
                  type="text"
                  value={autor}
                  onChange={(event) => setAutor(event.target.value)}
                  placeholder="Ej. Gabriel García Márquez"
                />
              </label>
              <label>
                Estado:
                <select
                  value={estado}
                  onChange={(event) => setEstado(event.target.value)}
                >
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
                  onChange={(event) => setPuntaje(Number(event.target.value))}
                />
              </label>
              <button type="submit">Agregar libro</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
