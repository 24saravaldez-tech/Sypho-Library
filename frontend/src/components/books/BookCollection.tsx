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
import { Link } from "react-router";
import { useState } from "react";
import { useLibrary } from "@/context/LibraryContext";
import { apiErrorMessage } from "@/api/pagination";
import type { FiltrosLibros, Libro } from "@/api/api.types";
import type { LucideIcon } from "lucide-react";
export function BookCollection({
  books,
  title = "Tus historias",
  onSelect, total, onFiltersChange, loading = false, showStatusFilters = true,
}: {
  books: Libro[];
  total?: number;
  onFiltersChange?: (filters: FiltrosLibros) => void;
  loading?: boolean;
  showStatusFilters?: boolean;
  title?: string;
  onSelect: (id: number) => void;
}) {

  const { toggleFavorite, notify, readingTypes, isLoading, isError } = useLibrary();
  const [savingFavorites, setSavingFavorites] = useState<number[]>([]);
  async function toggle(id: number) {
    setSavingFavorites((current) => [...current, id]);
    try {
      await toggleFavorite(id);
    } catch (error) {
      notify(apiErrorMessage(error));
    } finally {
      setSavingFavorites((current) => current.filter((value) => value !== id));
    }
  }
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Todos");
  const [sort, setSort] = useState("recent");
  const [layout, setLayout] = useState<"grid" | "list">("grid");


  const formatIcons: Record<string, LucideIcon | undefined> = {
    FISICO: BookMarked,
    DIGITAL: Tablet,
    AUDIOLIBRO: Headphones,
  };

  const filtered = onFiltersChange ? books : books
    .filter(
      (b) =>
        (status === "Todos" || b.estado === ({ Leyendo: "EN_CURSO", Terminado: "TERMINADO", Pendiente: "PENDIENTE", Descontinuado: "ABANDONADO" }[status])) &&
        `${b.titulo} ${b.autor_nombre}`
          .toLocaleLowerCase()
          .includes(query.toLocaleLowerCase()),
    )
    .sort((a, b) =>
      sort === "az"
        ? a.autor_nombre.localeCompare(b.autor_nombre, "es")
        : sort === "rating"
          ? (b.calificacion ?? 0) - (a.calificacion ?? 0)
          : b.id - a.id,
    );
  const changeFilters = (text: string, state: string, order: string) => {
    const estados: Record<string, FiltrosLibros["estado"]> = {
      Leyendo: "EN_CURSO", Terminado: "TERMINADO", Pendiente: "PENDIENTE", Descontinuado: "ABANDONADO",
    };
    onFiltersChange?.({ buscar: text, estado: estados[state],
      ordenarPor: order === "az" ? "titulo" : order === "rating" ? "calificacion" : "id",
      orden: order === "az" ? "asc" : "desc" });
  };
  if (isLoading) return <p>Cargando biblioteca…</p>;
  if (isError) return <p role="alert">No se pudo cargar la biblioteca.</p>;
  return (
    <section className="collection-section">
      <div className="section-heading collection-heading">
        <h2>
          {title} <span>{total ?? filtered.length}</span>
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
        {showStatusFilters && <div className="status-tabs" aria-label="Filtrar por estado">
          {["Todos", "Leyendo", "Terminado", "Pendiente", "Descontinuado"].map(
            (s) => (
              <button
                key={s}
                className={status === s ? "active" : ""}
                onClick={() => { setStatus(s); changeFilters(query, s, sort); }}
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
        </div>}
        <div className="collection-tools">
          <label className="search-input">
            <Search size={17} />
            <input
              aria-label="Buscar título o autor"
              placeholder="Buscar título o autor…"
              value={query}
              onChange={(e) => { setQuery(e.target.value); changeFilters(e.target.value, status, sort); }}
            />
            {query && (
              <button
                className="icon-button"
                aria-label="Limpiar búsqueda"
                onClick={() => { setQuery(""); changeFilters("", status, sort); }}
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
              onChange={(e) => { setSort(e.target.value); changeFilters(query, status, e.target.value); }}
            >
              <option value="recent">Más recientes</option>
              <option value="az">Título: A a Z</option>
              <option value="rating">Mejor calificados</option>
            </select>
            <ChevronDown size={14} />
          </label>
        </div>
      </div>
      {loading ? <p>Cargando libros…</p> : filtered.length ? (
        <div className={`book-grid ${layout === "list" ? "book-list" : ""}`}>
          {filtered.map((book) => {
            const code = readingTypes.find((type) => type.id === book.tipo_lectura_id)?.codigo ?? "";
            const Icon = formatIcons[code] ?? BookMarked;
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
                  <button
                    className={`favorite-button ${book.favorito ? "is-favorite" : ""}`}
                    aria-label={`${book.favorito ? "Quitar de" : "Añadir a"} favoritos: ${book.titulo}`}
                    aria-pressed={book.favorito}
                    disabled={savingFavorites.includes(book.id)}
                    onClick={() => void toggle(book.id)}
                  >
                    <Heart
                      size={16}
                      fill={book.favorito ? "currentColor" : "none"}
                    />
                  </button>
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
                  <p><Link to={`/authors/${book.autor_id}`}>{book.autor_nombre}</Link></p>
                  <div className="book-card-bottom">
                    {(book.calificacion ?? 0) > 0 ? (
                      <Stars value={book.calificacion ?? 0} />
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
              changeFilters("", "Todos", sort);
            }}
          >
            Limpiar filtros
          </Button>
        </div>
      )}
    </section>
  );
}
