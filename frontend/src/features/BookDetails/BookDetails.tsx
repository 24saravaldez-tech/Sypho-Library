import { useState } from "react";
import { Heart, Check, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { BookCover } from "@/components/BookCover";
import { Stars } from "@/components/books/Stars";
import { useLibrary } from "@/context/LibraryContext";
import type { EstadoLectura, SeguimientoLibro } from "@/api/api.types";
import { apiErrorMessage } from "@/api/pagination";
import { useGetOneBookQuery } from "../Services/BooksApi/BooksApi";
import { RegisterReading } from "@/features/RegisterReading/RegisterReading";
import { Link, useParams } from "react-router";

export function BookDetails({ onClose }: { onClose: () => void }) {
  const { updateBook, toggleFavorite, notify } = useLibrary();
  const { id } = useParams<{ id: string }>();
  const { currentData: selectedBook, isFetching, isError } = useGetOneBookQuery(id ?? "", { skip: !id });
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(values: SeguimientoLibro) {
    if (!selectedBook) return;
    setSaving(true);
    setError("");
    try {
      await updateBook(selectedBook, values);
    } catch (error) {
      setError(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }
  async function favorite() {
    if (!selectedBook) return;
    setSaving(true);
    setError("");
    try {
      await toggleFavorite(selectedBook.id);
    } catch (error) {
      setError(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }
  const audio = selectedBook?.tipo_lectura_nombre === "Audiolibro";
  const progress = audio ? selectedBook?.segundo_actual : selectedBook?.pagina_actual;

  return (
    <>
    <Dialog
      open={!!id}
      onOpenChange={(open) => { if (!open) onClose(); }}
      title="Entre páginas"
      description="Un vistazo a tu lectura."
    >
      {isFetching && !selectedBook && <p>Cargando libro…</p>}
      {isError && <p role="alert">No se pudo cargar el libro.</p>}
      {error && <p role="alert" className="form-error">{error}</p>}
      {selectedBook && (
        <div className="book-detail">
          <div className="detail-overview">
            <BookCover book={selectedBook} />
            <div>
              <span className="eyebrow">{selectedBook.categoria_nombre}</span>
              <div className="book-title-row"><h2>{selectedBook.titulo}</h2>
                <button type="button" className="icon-button" aria-label="Editar información del libro" onClick={() => setEditing(true)}><Pencil size={18} /></button>
              </div>
              <p><Link to={`/authors/${selectedBook.autor_id}`}>{selectedBook.autor_nombre}</Link></p>
              <span className="detail-format">
                {selectedBook.tipo_lectura_nombre} · {progress ?? 0}{" "}
                {audio ? "segundos" : "páginas"}
              </span>
              <Button variant="outline" size="sm" disabled={saving} onClick={() => void favorite()}>
                <Heart size={15} fill={selectedBook.favorito ? "currentColor" : "none"} />
                {selectedBook.favorito ? "En tus favoritos" : "Añadir a favoritos"}
              </Button>
            </div>
          </div>
          <p className="detail-description">{selectedBook.descripcion}</p>
          <label>
            Estado de lectura
            <select
              value={selectedBook.estado}
              disabled={saving}
              onChange={(e) => void save({ estado: e.target.value as EstadoLectura })}
            >
              <option value="PENDIENTE">Pendiente</option>
              <option value="EN_CURSO">Leyendo</option>
              <option value="TERMINADO">Terminado</option>
              <option value="ABANDONADO">Descontinuado</option>
            </select>
          </label>
          <div className="detail-progress">
            <label htmlFor="reading-progress">{audio ? "Segundo actual" : "Página actual"}</label>
            <input
              key={`${selectedBook.id}-${progress}`}
              id="reading-progress"
              type="number"
              min="0"
              step="1"
              defaultValue={progress ?? 0}
              disabled={saving}
              onBlur={(e) => {
                const value = Number(e.target.value);
                if (Number.isInteger(value) && value >= 0 && value !== (progress ?? 0)) {
                  void save(audio ? { segundo_actual: value } : { pagina_actual: value });
                }
              }}
            />
          </div>
          <label>
            ¿Qué te está pareciendo?
            <fieldset disabled={saving} style={{ border: 0, padding: 0, margin: 0 }}>
              <Stars value={selectedBook.calificacion ?? 0} onChange={(calificacion) => void save({ calificacion })} />
            </fieldset>
          </label>
          <div className="dialog-actions">
            <Button disabled={saving} onClick={() => { onClose(); notify("Lectura actualizada."); }}>
              <Check size={17} /> Listo
            </Button>
          </div>
        </div>
      )}
    </Dialog>
    {selectedBook && <RegisterReading book={selectedBook} open={editing} onOpenChange={setEditing} onSaved={() => { setEditing(false); notify("Libro actualizado."); }} />}
    </>
  );
}
