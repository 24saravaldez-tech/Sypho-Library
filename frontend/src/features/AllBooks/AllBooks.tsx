import {
  BookOpen,
  Library,
  Star,
  Coffee,
  CheckCheck,
  Leaf,
} from "lucide-react";
//import { useLibrary } from "@/context/LibraryContext";
import { PaginatedBooks } from "@/components/books/PaginatedBooks";
import { useLibrary } from "@/context/LibraryContext";
import { ContinueReading } from "@/features/ReadingNow/ContinueReading";

export function AllBooks({ onSelect, onReadingNow }: {
  onSelect: (id: number) => void;
  onReadingNow: () => void;
}) {
  const { resumen, isLoading, isError } = useLibrary();
  if (isLoading) return <p>Cargando libros…</p>;
  if (isError) return <p>No se pudieron cargar los libros.</p>;
  const average = resumen.calificacionMedia?.toFixed(1) ?? "—";
  return (
    <>
      {" "}
      <section className="welcome-banner">
        <div className="banner-copy">
          <span className="banner-tag">
            <Coffee size={15} /> UN MOMENTO SOLO PARA TI
          </span>
          <h2>
            Un café. Un libro.
            <br />
            <em>Un mundo por descubrir.</em>
          </h2>
          <p>
            Desconecta del ruido y conecta con una buena historia.
            <br className="desktop-break" /> Tu próximo capítulo empieza aquí.
          </p>
          <button className="banner-link" onClick={() => onReadingNow()}>
            <BookOpen size={16} /> Continuar mi lectura
          </button>
        </div>
        <div className="banner-art" aria-hidden="true">
          <div className="art-orbit" />
          <span className="art-spark spark-one">✦</span>
          <span className="art-spark spark-two">✧</span>
          <div className="art-book book-back">
            <span>
              historias
              <br />
              para
              <br />
              <em>quedarse</em>
            </span>
            <Leaf size={25} />
          </div>
          <div className="art-book book-front">
            <small>EL ARTE DE</small>
            <span>
              perderse
              <br />
              entre
              <br />
              <em>páginas.</em>
            </span>
            <BookOpen size={30} />
          </div>
          <div className="coffee-saucer">
            <div className="coffee-cup">
              <div className="coffee-liquid" />
            </div>
          </div>
          <span className="art-caption">aquí, el tiempo va más despacio.</span>
        </div>
      </section>
      <div className="stats-row">
        {[
          {
            icon: Library,
            label: "En mi biblioteca",
            value: resumen.total,
            note: "historias por descubrir",
          },
          {
            icon: BookOpen,
            label: "Leyendo ahora",
            value: resumen.leyendo,
            note: "aventuras en progreso",
          },
          {
            icon: CheckCheck,
            label: "Terminados",
            value: resumen.terminados,
            note: "mundos que ya son tuyos",
          },
          {
            icon: Star,
            label: "Calificación media",
            value: average,
            note: "de 5 estrellas",
          },
        ].map(({ icon: Icon, label, value, note }) => (
          <div className="stat-card" key={label}>
            <span className="stat-icon">
              <Icon size={20} />
            </span>
            <div>
              <span className="stat-label">{label}</span>
              <strong>
                {value}
                <small>{note}</small>
              </strong>
            </div>
          </div>
        ))}
      </div>
      <ContinueReading onSelect={onSelect} onViewAll={onReadingNow} />
      <PaginatedBooks title="Mi colección" onSelect={onSelect} />
    </>
  );
}
