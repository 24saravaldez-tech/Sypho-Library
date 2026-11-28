import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Check, X } from "lucide-react";
import { initialBooks, type Book } from "@/data/demo";
import type { Author } from "@/features/Authors/model";
import type { Genre } from "@/features/Genres/model";
import { normalizeName } from "@/lib/catalog";

type LibraryContextValue = {
  books: Book[];
  authors: Author[];
  genres: Genre[];
  addBook: (book: Omit<Book, "id">) => void;
  updateBook: (id: number, values: Partial<Book>) => void;
  addAuthor: (name: string, biography: string) => Author | undefined;
  addGenre: (name: string, description: string) => Genre | undefined;
  notify: (message: string) => void;
};
const LibraryContext = createContext<LibraryContextValue | null>(null);
export function LibraryProvider({ children }: { children: ReactNode }) {
  const [books, setBooks] = useState(initialBooks);
  const [authors, setAuthors] = useState<Author[]>(() =>
    [...new Set(initialBooks.map((b) => b.author))].map((name, i) => ({
      id: `author-${i}`,
      name,
      biography: "",
    })),
  );
  const [genres, setGenres] = useState<Genre[]>(() =>
    [...new Set([...initialBooks.map((b) => b.genre), "Otro"])].map(
      (name, i) => ({ id: `genre-${i}`, name, description: "" }),
    ),
  );
  const [notice, notify] = useState("");
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => notify(""), 4000);
    return () => clearTimeout(timer);
  }, [notice]);
  function addAuthor(name: string, biography: string) {
    const clean = name.trim().replace(/\s+/g, " ");
    if (
      !clean ||
      authors.some((a) => normalizeName(a.name) === normalizeName(clean))
    )
      return;
    const author = {
      id: crypto.randomUUID(),
      name: clean,
      biography: biography.trim(),
    };
    setAuthors((current) => [...current, author]);
    return author;
  }
  function addGenre(name: string, description: string) {
    const clean = name.trim().replace(/\s+/g, " ");
    if (
      !clean ||
      genres.some((g) => normalizeName(g.name) === normalizeName(clean))
    )
      return;
    const genre = {
      id: crypto.randomUUID(),
      name: clean,
      description: description.trim(),
    };
    setGenres((current) => [...current, genre]);
    return genre;
  }
  return (
    <LibraryContext.Provider
      value={{
        books,
        authors,
        genres,
        addBook: (book) =>
          setBooks((current) => [
            ...current,
            { ...book, id: Math.max(0, ...current.map((b) => b.id)) + 1 },
          ]),
        updateBook: (id, values) =>
          setBooks((current) =>
            current.map((b) => (b.id === id ? { ...b, ...values } : b)),
          ),
        addAuthor,
        addGenre,
        notify,
      }}
    >
      {children}
      {notice && (
        <div className="toast" role="status">
          <Check size={18} />
          {notice}
          <button
            className="icon-button"
            aria-label="Cerrar aviso"
            onClick={() => notify("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </LibraryContext.Provider>
  );
}
export function useLibrary() {
  const context = useContext(LibraryContext);
  if (!context) throw new Error("Falta LibraryProvider");
  return context;
}
