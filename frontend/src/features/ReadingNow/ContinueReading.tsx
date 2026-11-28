import { BookOpen } from "lucide-react";
import { BookCover } from "@/components/BookCover";
import { useLibrary } from "@/context/LibraryContext";
export function ContinueReading({
  onSelect,
  onViewAll,
}: {
  onSelect: (id: number) => void;
  onViewAll: () => void;
}) {
  const { books } = useLibrary();
  const reading = books.filter((b) => b.status === "Leyendo");
  if (!reading.length) return null;
  return (
    <section className="currently-section">
      <div className="section-heading">
        <h2>
          Entre tus manos <span>{reading.length}</span>
        </h2>
        <button className="text-button" onClick={() => onViewAll()}>
          Ver lecturas en curso
        </button>
      </div>
      <div className="currently-grid">
        {reading.slice(0, 2).map((book) => (
          <button
            className="currently-card"
            key={book.id}
            onClick={() => onSelect(book.id)}
          >
            <BookCover book={book} small />
            <div className="currently-info">
              <span className="currently-label">LEYENDO AHORA</span>
              <h3>{book.title}</h3>
              <p>{book.author}</p>
              <div className="progress-meta">
                <span>
                  {book.format === "Audiolibro"
                    ? "Progreso de escucha"
                    : `Página ${book.progress} de ${book.pages}`}
                </span>
                <b>{Math.round((book.progress / book.pages) * 100)}%</b>
              </div>
              <div className="progress-track">
                <i
                  style={{
                    width: `${(book.progress / book.pages) * 100}%`,
                  }}
                />
              </div>
            </div>
            <span className="continue-icon">
              <BookOpen size={18} />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
