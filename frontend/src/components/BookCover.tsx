import { coverUrl } from "@/components/books/CoverUpload";
import type { Libro } from "@/api/api.types";

//import type { Book } from "../data/demo";
export function BookCover({
  book,
  small = false,
}: {
  book: Libro;
  small?: boolean;
}) {
  return (
    <div
      className={`book-cover ${book.portada_url ? "has-cover-image" : "cover-null"} ${small ? "cover-small" : ""}`}
      aria-label={`Portada de ${book.titulo}`}
    >
      {book.portada_url && <img className="book-cover-image" src={coverUrl(book.portada_url)} alt="" />}
      <div className="cover-grain" />
      <div className="cover-art">
        <i />
        <i />
        <i />
      </div>
      <div className="cover-content">
        <span className="cover-author">{book.autor_nombre}</span>
        <span className="cover-title">{book.titulo}</span>
        <span className="cover-edition">SYPHO · BIBLIOTECA PERSONAL</span>
      </div>
    </div>
  );
}
