import { useEffect, useMemo, useState } from "react";
import Header from "./components/Header.jsx";
import Filters from "./components/Filters.jsx";
import BookList from "./components/BookList.jsx";
import BookForm from "./components/BookForm.jsx";
import BookPreviewModal from "./components/BookPreviewModal.jsx";
import Pagination from "./components/Pagination.jsx";
import CategoryView from "./components/CategoryView.jsx";

const BOOKS_KEY = "miColeccionLibros";

function getStoredBooks() {
  const stored = localStorage.getItem(BOOKS_KEY);
  if (!stored) return [];
  try {
    const books = JSON.parse(stored);
    return books.map((book) => ({
      ...book,
      categoria: book.categoria || "Sin categoría",
    }));
  } catch {
    return [];
  }
}

function App() {
  const [libros, setLibros] = useState(getStoredBooks);
  const [titulo, setTitulo] = useState("");
  const [autor, setAutor] = useState("");
  const [categoria, setCategoria] = useState("");
  const [estado, setEstado] = useState("pendiente");
  const [puntaje, setPuntaje] = useState(3);
  const [imagen, setImagen] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [searchTerm, setSearchTerm] = useState("");
  const [previewBook, setPreviewBook] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [currentView, setCurrentView] = useState("general");
  const [selectedCategory, setSelectedCategory] = useState(null);

  const itemsPerPage = 4;

  useEffect(() => {
    localStorage.setItem(BOOKS_KEY, JSON.stringify(libros));
  }, [libros]);

  const uniqueCategories = useMemo(() => {
    const cats = libros.map((b) => b.categoria || "Sin categoría");
    return Array.from(new Set(cats)).sort();
  }, [libros]);

  const readBooks = libros.filter((book) => book.estado === "leido").length;
  const pendingBooks = libros.filter(
    (book) => book.estado === "pendiente",
  ).length;

  const getViewBooks = () => {
    if (currentView === "category-detail" && selectedCategory) {
      return libros.filter((b) => (b.categoria || "Sin categoría") === selectedCategory);
    }
    return libros;
  };

  const viewBooks = getViewBooks();

  const filteredBooks = useMemo(() => {
    return viewBooks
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
        if (sortBy === "title") return a.titulo.localeCompare(b.titulo);
        if (sortBy === "author") return a.autor.localeCompare(b.autor);
        if (sortBy === "rating") return b.puntaje - a.puntaje;
        return b.id - a.id;
      });
  }, [viewBooks, filterStatus, searchTerm, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBooks.length / itemsPerPage),
  );
  const currentBooks = filteredBooks.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, sortBy, searchTerm, currentView, selectedCategory]);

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
    setCategoria("");
    setEstado("pendiente");
    setPuntaje(3);
    setImagen(null);
    if (formElement) formElement.reset();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!titulo.trim() || !autor.trim() || !categoria.trim()) return;
    const nuevoLibro = {
      id: Date.now(),
      titulo: titulo.trim(),
      autor: autor.trim(),
      categoria: categoria.trim(),
      estado,
      puntaje,
      imagen,
    };
    setLibros((prev) => [nuevoLibro, ...prev]);
    resetForm(event.target);
    setCurrentPage(1);
    setIsModalOpen(false);
  };

  const handleSelectCategory = (categoryName) => {
    setSelectedCategory(categoryName);
    setCurrentView("category-detail");
    setCurrentPage(1);
  };

  const handleBackToCategories = () => {
    setCurrentView("categories");
    setCurrentPage(1);
  };

  const handleBackToGeneral = () => {
    setCurrentView("general");
    setSelectedCategory(null);
    setCurrentPage(1);
  };

  return (
    <div className="app-container">
      <Header
        bookCount={libros.length}
        onOpenModal={() => setIsModalOpen(true)}
        currentView={currentView}
        selectedCategory={selectedCategory}
        onViewChange={(view) => {
          if (view === "general") handleBackToGeneral();
          else if (view === "categories") {
            setCurrentView("categories");
            setSelectedCategory(null);
            setCurrentPage(1);
          }
        }}
        onBackClick={
          currentView === "category-detail"
            ? handleBackToCategories
            : undefined
        }
      />

      {currentView === "general" && (
        <>
          <div className="toolbar">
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

          <Filters
            searchTerm={searchTerm}
            filterStatus={filterStatus}
            sortBy={sortBy}
            onSearchChange={(event) => setSearchTerm(event.target.value)}
            onStatusChange={(event) => setFilterStatus(event.target.value)}
            onSortChange={(event) => setSortBy(event.target.value)}
          />

          <BookList books={currentBooks} onPreview={setPreviewBook} />

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) =>
              setCurrentPage(Math.max(1, Math.min(totalPages, page)))
            }
          />
        </>
      )}

      {currentView === "categories" && (
        <CategoryView
          categories={uniqueCategories}
          books={libros}
          onSelectCategory={handleSelectCategory}
        />
      )}

      {currentView === "category-detail" && (
        <>
          <Filters
            searchTerm={searchTerm}
            filterStatus={filterStatus}
            sortBy={sortBy}
            onSearchChange={(event) => setSearchTerm(event.target.value)}
            onStatusChange={(event) => setFilterStatus(event.target.value)}
            onSortChange={(event) => setSortBy(event.target.value)}
          />

          <BookList books={currentBooks} onPreview={setPreviewBook} />

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) =>
              setCurrentPage(Math.max(1, Math.min(totalPages, page)))
            }
          />
        </>
      )}

      {isModalOpen && (
        <BookForm
          titulo={titulo}
          autor={autor}
          categoria={categoria}
          estado={estado}
          puntaje={puntaje}
          onTituloChange={(event) => setTitulo(event.target.value)}
          onAutorChange={(event) => setAutor(event.target.value)}
          onCategoriaChange={(event) => setCategoria(event.target.value)}
          onEstadoChange={(event) => setEstado(event.target.value)}
          onPuntajeChange={(event) => setPuntaje(Number(event.target.value))}
          onImageChange={handleImageChange}
          onSubmit={handleSubmit}
          onClose={() => setIsModalOpen(false)}
        />
      )}

      {previewBook && (
        <BookPreviewModal
          book={previewBook}
          onClose={() => setPreviewBook(null)}
        />
      )}
    </div>
  );
}

export default App;
