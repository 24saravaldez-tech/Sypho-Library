import { BookOpen } from "lucide-react";
import { BookCover } from "@/components/BookCover";
import { useGetAllBooksQuery } from "@/features/Services/BooksApi/BooksApi";
export function ContinueReading({
  onSelect,
  onViewAll,
}: {
  onSelect: (id: number) => void;
  onViewAll: () => void;
}) {
  const { data } = useGetAllBooksQuery({ estado: "EN_CURSO", pagina: 1, limite: 2 });
  const reading = data?.libros ?? [];
  if (!reading.length) return null;
  return (
    <section className="currently-section">
      <div className="section-heading">
        <h2>
          Entre tus manos <span>{data?.total ?? 0}</span>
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
              <h3>{book.titulo}</h3>
              <p>{book.autor_nombre}</p>
              <div className="progress-meta">
                <span>
                  {book.tipo_lectura_nombre === "Audiolibro"
                    ? `Segundo ${book.segundo_actual ?? 0}`
                    : `Página ${book.pagina_actual ?? 0}`}
                </span>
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
