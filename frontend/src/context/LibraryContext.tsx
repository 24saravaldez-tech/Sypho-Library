import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Check, X } from "lucide-react";
import type { Author } from "@/features/Authors/model";
import type { Genre } from "@/features/Genres/model";
import type { DatosLibro, Libro, RegistroLibro, TipoLectura, ResumenLibros } from "@/api/api.types";
import { apiErrorMessage } from "@/api/pagination";
import {
  useCreateBookMutation, useGetAllBooksQuery, useToggleBookFavoriteMutation,
  useUpdateBookMutation,
} from "@/features/Services/BooksApi/BooksApi";
import {
  useCreateCategoryMutation, useGetCategoriesQuery,
} from "@/features/Services/CategoriesApi/CategoresApi";
import { useCreateAuthorMutation, useGetAuthorsQuery } from "@/features/Services/AuthosApi/AuthosApi";
import { useGetReadingTypesQuery } from "@/features/Services/ReadingTypesApi/ReadingTypesApi";

type LibraryContextValue = {
  books: Libro[];
  resumen: ResumenLibros;
  authors: Author[];
  genres: Genre[];
  readingTypes: TipoLectura[];
  isLoading: boolean;
  isError: boolean;
  addBook: (book: DatosLibro, favorite?: boolean) => Promise<RegistroLibro>;
  updateBook: (book: Libro, values: Partial<DatosLibro>) => Promise<void>;
  toggleFavorite: (id: number) => Promise<void>;
  addAuthor: (name: string, biography: string) => Promise<Author>;
  addGenre: (name: string) => Promise<Genre>;
  notify: (message: string) => void;
};
const LibraryContext = createContext<LibraryContextValue | null>(null);
export function LibraryProvider({ children }: { children: ReactNode }) {
  const bookQuery = useGetAllBooksQuery();
  const authorQuery = useGetAuthorsQuery();
  const categoryQuery = useGetCategoriesQuery();
  const typeQuery = useGetReadingTypesQuery();
  const books = bookQuery.data?.libros ?? [];
  const authors = (authorQuery.data ?? []).map((a) => ({
    id: String(a.id), name: a.nombre, biography: a.detalles ?? "", bookCount: a.libro?.length ?? 0,
  }));
  const genres = (categoryQuery.data ?? []).map((g) => ({
    id: String(g.id), name: g.nombre, description: "", bookCount: g._count?.libro ?? 0,
  }));
  const [createBook] = useCreateBookMutation();
  const [saveBook] = useUpdateBookMutation();
  const [favoriteBook] = useToggleBookFavoriteMutation();
  const [createAuthor] = useCreateAuthorMutation();
  const [createCategory] = useCreateCategoryMutation();
  const [notice, notify] = useState("");
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => notify(""), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  async function addAuthor(name: string, biography: string): Promise<Author> {
    const author = await createAuthor({
      nombre: name.trim(), descripcion: biography.trim() || null,
    }).unwrap();
    return { id: String(author.id), name: author.nombre, biography: author.detalles ?? "" };
  }
  async function addGenre(name: string): Promise<Genre> {
    const genre = await createCategory({ nombre: name.trim() }).unwrap();
    return { id: String(genre.id), name: genre.nombre, description: "" };
  }
  async function addBook(body: DatosLibro, favorite = false) {
    const book = await createBook(body).unwrap();
    if (favorite) {
      try {
        await favoriteBook(book.id).unwrap();
      } catch (error) {
        notify(`Libro guardado; no se pudo marcar como favorito: ${apiErrorMessage(error)}`);
      }
    }
    return book;
  }
  async function updateBook(book: Libro, values: Partial<DatosLibro>) {
    await saveBook({
      id: book.id,
      body: {
        titulo: book.titulo, anio: book.anio, descripcion: book.descripcion ?? null,
        autor_id: book.autor_id, categoria_id: book.categoria_id,
        ...values,
      },
    }).unwrap();
  }
  async function toggleFavorite(id: number) {
    await favoriteBook(id).unwrap();
  }
  return (
    <LibraryContext.Provider value={{
      books, resumen: bookQuery.data?.resumen ?? { total: 0, leyendo: 0, terminados: 0, favoritos: 0, calificacionMedia: null },
      authors, genres, readingTypes: typeQuery.data ?? [],
      isLoading: [bookQuery, authorQuery, categoryQuery, typeQuery].some((q) => q.isLoading),
      isError: [bookQuery, authorQuery, categoryQuery, typeQuery].some((q) => q.isError),
      addBook, updateBook, toggleFavorite, addAuthor, addGenre, notify,
    }}>
      {children}
      {notice && (
        <div className="toast" role="status">
          <Check size={18} />
          {notice}
          <button className="icon-button" aria-label="Cerrar aviso" onClick={() => notify("")}>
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
