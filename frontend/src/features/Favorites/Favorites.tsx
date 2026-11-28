import { useLibrary } from "@/context/LibraryContext";
import { BookCollection } from "@/components/books/BookCollection";
export function Favorites({ onSelect }: { onSelect: (id: number) => void }) {
  const { books } = useLibrary();
  const collection = books.filter((b) => b.favorite);
  return <BookCollection books={collection} onSelect={onSelect} />;
}
