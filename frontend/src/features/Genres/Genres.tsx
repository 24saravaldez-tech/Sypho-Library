import { useState } from "react";
import { Tags, Plus, Search, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLibrary } from "@/context/LibraryContext";
import { normalizeName, readingCount } from "@/lib/catalog";
import { GenreForm } from "./GenreForm";
export function Genres() {
  const { genres, isLoading, isError } = useLibrary();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const filtered = genres
    .filter((g) => normalizeName(g.name).includes(normalizeName(query)))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
  if (isLoading) return <p>Cargando catálogo…</p>;
  if (isError) return <p role="alert">No se pudo cargar el catálogo.</p>;
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">UN MUNDO PARA CADA HISTORIA</span>
          <h1>
            Géneros<span className="heading-dot">.</span>
          </h1>
          <p>Organiza tus lecturas con categorías que hablen de ti.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus size={18} /> Agregar género
        </Button>
      </div>
      <div className="catalog-toolbar">
        <span>{genres.length} géneros en tu catálogo</span>
        <label className="search-input">
          <Search size={17} />
          <input
            aria-label="Buscar género"
            placeholder="Buscar género…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <div className="catalog-grid">
        {filtered.map((genre) => (
          <article className="catalog-card" key={genre.id}>
            <span className="catalog-icon">
              <Tags size={23} />
            </span>
            <h2>{genre.name}</h2>
            <p>
              {genre.description ||
                "Un lugar para las historias de este género."}
            </p>
            <span className="catalog-book-count">
              <BookOpen size={15} />
              {readingCount(genre.bookCount ?? 0)}
            </span>
          </article>
        ))}
      </div>
      {!filtered.length && (
        <div className="empty-state">
          <Tags size={32} />
          <h3>No encontramos géneros</h3>
          <p>Prueba otra búsqueda o crea tu propio género.</p>
          <Button variant="outline" onClick={() => setQuery("")}>
            Limpiar búsqueda
          </Button>
        </div>
      )}
      <GenreForm open={open} onOpenChange={setOpen} />
    </>
  );
}
