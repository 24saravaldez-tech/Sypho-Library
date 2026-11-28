import { Heart, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { BookCover } from "@/components/BookCover";
import { Stars } from "@/components/books/Stars";
import { useLibrary } from "@/context/LibraryContext";
import type { Book } from "@/data/demo";
export function BookDetails({
  id,
  onClose,
}: {
  id: number | null;
  onClose: () => void;
}) {
  const { books, updateBook, notify } = useLibrary();
  const selectedBook = books.find((b) => b.id === id);
  return (
    <Dialog
      open={!!selectedBook}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Entre páginas"
      description="Un vistazo a tu lectura."
    >
      {selectedBook && (
        <div className="book-detail">
          <div className="detail-overview">
            <BookCover book={selectedBook} />
            <div>
              <span className="eyebrow">{selectedBook.genre}</span>
              <h2>{selectedBook.title}</h2>
              <p>{selectedBook.author}</p>
              <span className="detail-format">
                {selectedBook.format} · {selectedBook.pages}{" "}
                {selectedBook.format === "Audiolibro" ? "unidades" : "páginas"}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  updateBook(selectedBook.id, {
                    favorite: !selectedBook.favorite,
                  })
                }
              >
                <Heart
                  size={15}
                  fill={selectedBook.favorite ? "currentColor" : "none"}
                />
                {selectedBook.favorite
                  ? "En tus favoritos"
                  : "Añadir a favoritos"}
              </Button>
            </div>
          </div>
          <p className="detail-description">{selectedBook.description}</p>
          <label>
            Estado de lectura
            <select
              value={selectedBook.status}
              onChange={(e) => {
                const s = e.target.value as Book["status"];
                updateBook(selectedBook.id, {
                  status: s,
                  ...(s === "Terminado"
                    ? { progress: selectedBook.pages }
                    : {}),
                });
              }}
            >
              {["Pendiente", "Leyendo", "Terminado", "Descontinuado"].map(
                (s) => (
                  <option key={s}>{s}</option>
                ),
              )}
            </select>
          </label>
          <div className="detail-progress">
            <div className="progress-meta">
              <label htmlFor="reading-progress">
                {selectedBook.format === "Audiolibro"
                  ? "Progreso de escucha"
                  : "Progreso de lectura"}
              </label>
              <b>
                {selectedBook.progress} / {selectedBook.pages}
              </b>
            </div>
            <input
              id="reading-progress"
              type="range"
              min="0"
              max={selectedBook.pages}
              value={selectedBook.progress}
              onChange={(e) => {
                const progress = Number(e.target.value);
                updateBook(selectedBook.id, {
                  progress,
                  status:
                    progress === selectedBook.pages
                      ? "Terminado"
                      : progress > 0
                        ? "Leyendo"
                        : "Pendiente",
                });
              }}
            />
          </div>
          <label>
            ¿Qué te está pareciendo?
            <Stars
              value={selectedBook.rating}
              onChange={(rating) => updateBook(selectedBook.id, { rating })}
            />
          </label>
          <p className="form-hint">Los cambios de esta demo son temporales.</p>
          <div className="dialog-actions">
            <Button
              onClick={() => {
                onClose();
                notify("Lectura actualizada en esta sesión.");
              }}
            >
              <Check size={17} /> Listo
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
