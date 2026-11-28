import type { Book } from "../data/demo";
export function BookCover({
  book,
  small = false,
}: {
  book: Book;
  small?: boolean;
}) {
  return (
    <div
      className={`book-cover cover-${book.cover} ${small ? "cover-small" : ""}`}
      aria-label={`Portada de ${book.title}`}
    >
      <div className="cover-grain" />
      <div className="cover-art">
        <i />
        <i />
        <i />
      </div>
      <div className="cover-content">
        <span className="cover-author">{book.author}</span>
        <span className="cover-title">{book.title}</span>
        <span className="cover-edition">SYPHO · BIBLIOTECA PERSONAL</span>
      </div>
    </div>
  );
}
