import { Link } from "react-router";
import { useState } from "react";
import { UsersRound, Plus, Search, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLibrary } from "@/context/LibraryContext";
import { normalizeName, readingCount } from "@/lib/catalog";
import { AuthorForm } from "./AuthorForm";
export function Authors() {
  const { authors, isLoading, isError } = useLibrary();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const filtered = authors
    .filter((a) => normalizeName(a.name).includes(normalizeName(query)))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
  if (isLoading) return <p>Cargando catálogo…</p>;
  if (isError) return <p role="alert">No se pudo cargar el catálogo.</p>;
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">LAS VOCES DE TU BIBLIOTECA</span>
          <h1>
            Autores<span className="heading-dot">.</span>
          </h1>
          <p>Quienes imaginan los mundos que te acompañan.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus size={18} /> Agregar autor
        </Button>
      </div>
      <div className="catalog-toolbar">
        <span>{authors.length} autores en tu catálogo</span>
        <label className="search-input">
          <Search size={17} />
          <input
            aria-label="Buscar autor"
            placeholder="Buscar autor…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <div className="catalog-grid">
        {filtered.map((author) => (
          <article className="catalog-card" key={author.id}>
            <span className="catalog-icon">
              <UsersRound size={23} />
            </span>
            <h2><Link to={`/authors/${author.id}`}>{author.name}</Link></h2>
            <p>
              {author.biography || "Una voz que forma parte de tu biblioteca."}
            </p>
            <span className="catalog-book-count">
              <BookOpen size={15} />
              {readingCount(
                author.bookCount ?? 0,
              )}
            </span>
          </article>
        ))}
      </div>
      {!filtered.length && (
        <div className="empty-state">
          <UsersRound size={32} />
          <h3>No encontramos autores</h3>
          <p>Prueba otro nombre o añade un nuevo autor.</p>
          <Button variant="outline" onClick={() => setQuery("")}>
            Limpiar búsqueda
          </Button>
        </div>
      )}
      <AuthorForm open={open} onOpenChange={setOpen} />
    </>
  );
}
