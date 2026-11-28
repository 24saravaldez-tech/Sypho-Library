import { useState, type FormEvent } from "react";
import { Bookmark, Heart, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Stars } from "@/components/books/Stars";
import { AuthorForm } from "@/features/Authors/AuthorForm";
import { GenreForm } from "@/features/Genres/GenreForm";
import { useLibrary } from "@/context/LibraryContext";
import type { Book } from "@/data/demo";
export function RegisterReading({
  open,
  onOpenChange,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Una nueva historia"
      description="Dale un lugar a tu próxima lectura."
    >
      {open && (
        <ReadingFields onClose={() => onOpenChange(false)} onSaved={onSaved} />
      )}
    </Dialog>
  );
}
function ReadingFields({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const { books, authors, genres, addBook, notify } = useLibrary();
  const [draftRating, setDraftRating] = useState(0);
  const [author, setAuthor] = useState("");
  const [genre, setGenre] = useState("");
  const [newAuthor, setNewAuthor] = useState(false);
  const [newGenre, setNewGenre] = useState(false);
  const [error, setError] = useState("");
  function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title")).trim();
    const pages = Number(data.get("pages"));
    const status = data.get("status") as Book["status"];
    if (!title) {
      setError("Escribe el título del libro.");
      return;
    }
    if (
      !authors.some((a) => a.name === author) ||
      !genres.some((g) => g.name === genre)
    ) {
      setError("Selecciona un autor y un género del catálogo.");
      return;
    }
    addBook({
      title,
      author,
      genre,
      pages,
      status,
      format: data.get("format") as Book["format"],
      progress: status === "Terminado" ? pages : 0,
      rating: draftRating,
      favorite: data.get("favorite") === "on",
      cover: ["pride", "sea", "before", "addie"][books.length % 4],
      description:
        String(data.get("notes")).trim() ||
        "Una nueva historia en tu biblioteca. ¡Es hora de abrir la primera página!",
    });
    onClose();
    onSaved();
    notify("Tu nueva lectura ya tiene un lugar en la biblioteca.");
  }
  return (
    <>
      <form className="reading-form" onSubmit={register}>
        <div className="form-intro">
          <Bookmark size={20} />
          <span>Los grandes viajes empiezan con una primera página.</span>
        </div>
        <label>
          Título del libro
          <input
            name="title"
            placeholder="¿Qué vas a leer?"
            required
            maxLength={160}
          />
        </label>
        <label htmlFor="book-author">Autor o autora</label>
        <div className="catalog-field">
          <select
            id="book-author"
            name="author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            required
          >
            <option value="" disabled>
              Selecciona un autor
            </option>
            {authors.map((a) => (
              <option key={a.id} value={a.name}>
                {a.name}
              </option>
            ))}
          </select>
          <Button
            type="button"
            variant="outline"
            onClick={() => setNewAuthor(true)}
          >
            <Plus size={16} /> Nuevo autor
          </Button>
        </div>
        <div className="form-grid">
          <label>
            Formato
            <select name="format">
              <option>Físico</option>
              <option>Ebook</option>
              <option>Audiolibro</option>
            </select>
          </label>
          <label>
            Estado
            <select name="status">
              <option>Pendiente</option>
              <option>Leyendo</option>
              <option>Terminado</option>
              <option>Descontinuado</option>
            </select>
          </label>
          <label>
            Género
            <select
              name="genre"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              required
            >
              <option value="" disabled>
                Selecciona un género
              </option>
              {genres.map((g) => (
                <option key={g.id} value={g.name}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Páginas o unidades de audio
            <input
              name="pages"
              type="number"
              min="1"
              max="100000"
              defaultValue="300"
              required
            />
          </label>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="inline-catalog-action"
          onClick={() => setNewGenre(true)}
        >
          <Plus size={15} /> Nuevo género personalizado
        </Button>
        <label>
          Tu calificación <span className="optional">(opcional)</span>
          <Stars value={draftRating} onChange={setDraftRating} />
        </label>
        <label>
          Notas personales <span className="optional">(opcional)</span>
          <textarea
            name="notes"
            placeholder="¿Qué te llamó la atención de este libro?"
            rows={3}
            maxLength={2000}
          />
        </label>
        <label className="checkbox-label">
          <input name="favorite" type="checkbox" />
          <Heart size={16} /> Añadir a mis favoritos
        </label>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <p className="form-hint">
          Demo: esta lectura estará disponible hasta recargar la página.
        </p>
        <div className="dialog-actions">
          <Button variant="ghost" type="button" onClick={() => onClose()}>
            Cancelar
          </Button>
          <Button type="submit">
            <Plus size={17} /> Guardar lectura
          </Button>
        </div>
      </form>
      <AuthorForm
        open={newAuthor}
        onOpenChange={setNewAuthor}
        onCreated={(a) => setAuthor(a.name)}
      />
      <GenreForm
        open={newGenre}
        onOpenChange={setNewGenre}
        onCreated={(g) => setGenre(g.name)}
      />
    </>
  );
}
