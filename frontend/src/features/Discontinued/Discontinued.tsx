import { useLibrary } from "@/context/LibraryContext";
import { BookCollection } from "@/components/books/BookCollection";
export function Discontinued({ onSelect }: { onSelect: (id: number) => void }) {
  const { books } = useLibrary();
  const collection = books.filter((b) => b.status === "Descontinuado");
  return <BookCollection books={collection} onSelect={onSelect} />;
}
