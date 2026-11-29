import {
  Heart,
  Headphones,
  Tablet,
  BookMarked,
  Search,
  LayoutGrid,
  List,
  ChevronDown,
  X,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookCover } from "@/components/BookCover";
import { Stars } from "@/components/books/Stars";
import { useState } from "react";
//import type { Book } from "@/data/demo";
//import { useLibrary } from "@/context/LibraryContext";
import type { Libro } from "@/api/api.types";
import type { LucideIcon } from "lucide-react";
export function BookCollection({
  books,
  title = "Tus historias",
  onSelect,
}: {
  books: Libro[];
  title?: string;
  onSelect: (id: number) => void;
}) {
 // const { updateBook } = useLibrary();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Todos");
  const [sort, setSort] = useState("recent");
  const [layout, setLayout] = useState<"grid" | "list">("grid");


const formatIcons: Record<string, LucideIcon | undefined> = {
  Físico: BookMarked,
  Digital: Tablet,
  Audiolibro: Headphones,
};

  const filtered = books
    .filter(
      (b) =>
        (status === "Todos" || b.estado === status) &&
        `${b.titulo} ${b.autor_nombre}`
          .toLocaleLowerCase()
          .includes(query.toLocaleLowerCase()),
    )
    .sort((a, b) =>
      sort === "az"
        ? a.autor_nombre.localeCompare(b.autor_nombre, "es")
        : sort === "rating"
          ? b.calificacion - a.calificacion
          : b.id - a.id,
    );
  return (
    <section className="collection-section">
      <div className="section-heading collection-heading">
        <h2>
          {title} <span>{filtered.length}</span>
        </h2>
        <div className="view-switch" aria-label="Vista de la colección">
          <button
            aria-label="Vista de cuadrícula"
            aria-pressed={layout === "grid"}
            className={layout === "grid" ? "selected" : ""}
            onClick={() => setLayout("grid")}
          >
            <LayoutGrid size={17} />
          </button>
          <button
            aria-label="Vista de lista"
            aria-pressed={layout === "list"}
            className={layout === "list" ? "selected" : ""}
            onClick={() => setLayout("list")}
          >
            <List size={18} />
          </button>
        </div>
      </div>
      <div className="collection-toolbar">
        <div className="status-tabs" aria-label="Filtrar por estado">
          {["Todos", "Leyendo", "Terminado", "Pendiente", "Descontinuado"].map(
            (s) => (
              <button
                key={s}
                className={status === s ? "active" : ""}
                onClick={() => setStatus(s)}
                aria-pressed={status === s}
              >
                {s === "Terminado"
                  ? "Terminados"
                  : s === "Descontinuado"
                    ? "Descontinuados"
                    : s === "Pendiente"
                      ? "Pendientes"
                      : s}
              </button>
            ),
          )}
        </div>
        <div className="collection-tools">
          <label className="search-input">
            <Search size={17} />
            <input
              aria-label="Buscar título o autor"
              placeholder="Buscar título o autor…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                className="icon-button"
                aria-label="Limpiar búsqueda"
                onClick={() => setQuery("")}
              >
                <X size={14} />
              </button>
            )}
          </label>
          <label className="sort-select">
            <SlidersHorizontal size={15} />
            <select
              aria-label="Ordenar libros"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="recent">Más recientes</option>
              <option value="az">Título: A a Z</option>
              <option value="rating">Mejor calificados</option>
            </select>
            <ChevronDown size={14} />
          </label>
        </div>
      </div>
      {filtered.length ? (
        <div className={`book-grid ${layout === "list" ? "book-list" : ""}`}>
          {filtered.map((book) => {
            const Icon = formatIcons[book.tipo_lectura_nombre] ?? BookMarked;
            return (
              <article className="book-card" key={book.id}>
                <div className="book-cover-wrap">
                  <button
                    className="cover-open"
                    onClick={() => onSelect(book.id)}
                    aria-label={`Ver ${book.titulo}`}
                  >
                    <BookCover book={book} />
                  </button>
                  {/* <button
                    className={`favorite-button ${book.favorite ? "is-favorite" : ""}`}
                    aria-label={`${book.favorite ? "Quitar de" : "Añadir a"} favoritos: ${book.title}`}
                    aria-pressed={book.favorite}
                    onClick={() =>
                      updateBook(book.id, {
                        favorite: !book.favorite,
                      })
                    }
                  >
                    <Heart
                      size={16}
                      fill={book.favorite ? "currentColor" : "none"}
                    />
                  </button> */}
                  <span className="format-badge">
                    <Icon size={12} />
                    {book.tipo_lectura_nombre}
                  </span>
                </div>
                <div className="book-info">
                  <span
                    className={`status-badge status-${book.estado.toLowerCase()}`}
                  >
                    <i />
                    {book.estado}
                  </span>
                  <button
                    className="book-title-button"
                    onClick={() => onSelect(book.id)}
                  >
                    <h3>{book.titulo}</h3>
                  </button>
                  <p>{book.autor_nombre}</p>
                  <div className="book-card-bottom">
                    {book.calificacion > 0 ? (
                      <Stars value={book.calificacion} />
                    ) : (
                      <span className="unrated">Aún sin calificar</span>
                    )}
                    <span>{book.categoria_nombre}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={32} />
          <h3>Aquí empieza otra historia</h3>
          <p>No hay libros que coincidan con esta selección.</p>
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setStatus("Todos");
            }}
          >
            Limpiar filtros
          </Button>
        </div>
      )}
    </section>
  );
}
