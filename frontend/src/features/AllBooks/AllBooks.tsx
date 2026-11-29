import {
  BookOpen,
  Library,
  Star,
  Coffee,
  CheckCheck,
  Leaf,
} from "lucide-react";
//import { useLibrary } from "@/context/LibraryContext";
import { BookCollection } from "@/components/books/BookCollection";
import { ContinueReading } from "@/features/ReadingNow/ContinueReading";
import { useGetAllBooksQuery } from "./api/allBooksApi";

export function AllBooks({ onSelect, onReadingNow }: {
  onSelect: (id: number) => void;
  onReadingNow: () => void;
}) {
  // const { books } = useLibrary();
  const {
    data: books = [],
    isLoading,
    isError,
  } = useGetAllBooksQuery();

  if (isLoading) return <p>Cargando libros…</p>;
  if (isError) return <p>No se pudieron cargar los libros.</p>;
  // const reading = books
  //  const reading = books.filter((b) => b.estado === "Leyendo");

  //const finished = books
  const finished = books.filter((b) => b.estado === "TERMINADO").length;

  // const rated = books
  const rated = books.filter((b) => b.calificacion > 0);

  const average = books.length
    ? (rated.reduce((sum, b) => sum + b.calificacion, 0) / rated.length).toFixed(1)
    : "—";

  //  const average = rated.length
  // ? (rated.reduce((sum, b) => sum + b.rating, 0) / rated.length).toFixed(1)
  // : "—";
  console.log(books)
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
            value: books.length,
            note: "historias por descubrir",
          },
          {
            icon: BookOpen,
            label: "Leyendo ahora",
            value: 0,
            note: "aventuras en progreso",
          },
          {
            icon: CheckCheck,
            label: "Terminados",
            value: finished,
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
      <BookCollection books={books} title="Mi colección" onSelect={onSelect} />
    </>
  );
}
