import { useState, type FormEvent } from "react";
import { Bookmark, Heart, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Stars } from "@/components/books/Stars";
import { AuthorForm } from "@/features/Authors/AuthorForm";
import { GenreForm } from "@/features/Genres/GenreForm";
import { useLibrary } from "@/context/LibraryContext";
import { CoverUpload } from "@/components/books/CoverUpload";
import type { DatosLibro, EstadoLectura, Libro } from "@/api/api.types";
import { apiErrorMessage } from "@/api/pagination";
export function RegisterReading({
  open,
  onOpenChange,
  onSaved,
  book,
}: {
  book?: Libro;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={book ? "Editar libro" : "Una nueva historia"}
      description={book ? "Actualiza la información de tu lectura." : "Dale un lugar a tu próxima lectura."}
    >
      {open && (
        <ReadingFields key={book?.id ?? "new"} book={book} onClose={() => onOpenChange(false)} onSaved={onSaved} />
      )}
    </Dialog>
  );
}
function ReadingFields({
  book,
  onClose,
  onSaved,
}: {
  book?: Libro;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { authors, genres, readingTypes, addBook, updateBook, isLoading, isError } = useLibrary();
  const [draftRating, setDraftRating] = useState(book?.calificacion ?? 0);
  const [author, setAuthor] = useState(book ? String(book.autor_id) : "");
  const [genre, setGenre] = useState(book ? String(book.categoria_id) : "");
  const [newAuthor, setNewAuthor] = useState(false);
  const [newGenre, setNewGenre] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [cover, setCover] = useState<string | null>(book?.portada_url ?? null);
  const [uploading, setUploading] = useState(false);
  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title")).trim();
    const pages = Number(data.get("pages"));
    const status = data.get("status") as EstadoLectura;
    if (!title) {
      setError("Escribe el título del libro.");
      return;
    }
    if (
      !authors.some((a) => a.id === author) ||
      !genres.some((g) => g.id === genre)
    ) {
      setError("Selecciona un autor y un género del catálogo.");
      return;
    }
    const tipo = readingTypes.find((t) => t.id === Number(data.get("format")));
    if (!tipo) {
      setError("Selecciona un formato del catálogo.");
      return;
    }
    setSaving(true);
    try {
      const body: DatosLibro = {
        titulo: title,
        anio: Number(data.get("year")),
        autor_id: Number(author),
        categoria_id: Number(genre),
        tipo_lectura_id: tipo.id,
        estado: status,
        calificacion: draftRating,
        pagina_actual: tipo.codigo === "AUDIOLIBRO" ? null : pages,
        segundo_actual: tipo.codigo === "AUDIOLIBRO" ? pages : null,
        descripcion: String(data.get("notes")).trim() || null,
        portada_url: cover,
      };
      if (book) await updateBook(book, body);
      else await addBook(body, data.get("favorite") === "on");
      onClose();
      onSaved();
    } catch (error) {
      setError(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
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
            defaultValue={book?.titulo}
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
              <option key={a.id} value={a.id}>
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
            <select name="format" defaultValue={book?.tipo_lectura_id}>
              {readingTypes.map((type) => (
                <option key={type.id} value={type.id}>{type.nombre}</option>
              ))}
            </select>
          </label>
          <label>
            Estado
            <select name="status" defaultValue={book?.estado}>
              <option value="PENDIENTE">Pendiente</option>
              <option value="EN_CURSO">Leyendo</option>
              <option value="TERMINADO">Terminado</option>
              <option value="ABANDONADO">Descontinuado</option>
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
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Año de publicación
            <input name="year" type="number" min="1" defaultValue={book?.anio} required />
          </label>
          <label>
            Página o segundo actual
            <input
              name="pages"
              type="number"
              min="0"
              defaultValue={book ? (book.tipo_lectura_nombre === "Audiolibro" ? book.segundo_actual : book.pagina_actual) ?? 0 : 0}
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
            defaultValue={book?.descripcion ?? ""}
            placeholder="¿Qué te llamó la atención de este libro?"
            rows={3}
            maxLength={2000}
          />
        </label>
        <CoverUpload value={cover} onChange={setCover} onBusyChange={setUploading} />
        {!book && <label className="checkbox-label">
          <input name="favorite" type="checkbox" />
          <Heart size={16} /> Añadir a mis favoritos
        </label>}
        {isError && <p role="alert">No se pudieron cargar los catálogos.</p>}
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <p className="form-hint">
          La lectura se guardará en tu biblioteca.
        </p>
        <div className="dialog-actions">
          <Button variant="ghost" type="button" onClick={() => onClose()}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving || uploading || isLoading || isError}>
            <Plus size={17} /> {book ? "Guardar cambios" : "Guardar lectura"}
          </Button>
        </div>
      </form>
      <AuthorForm
        open={newAuthor}
        onOpenChange={setNewAuthor}
        onCreated={(a) => setAuthor(a.id)}
      />
      <GenreForm
        open={newGenre}
        onOpenChange={setNewGenre}
        onCreated={(g) => setGenre(g.id)}
      />
    </>
  );
}
