import { useLibrary } from "@/context/LibraryContext";
import { BookCollection } from "@/components/books/BookCollection";
export function ReadingNow({ onSelect }: { onSelect: (id: number) => void }) {
  const { books } = useLibrary();
  const collection = books.filter((b) => b.status === "Leyendo");
  return <BookCollection books={collection} onSelect={onSelect} />;
}
