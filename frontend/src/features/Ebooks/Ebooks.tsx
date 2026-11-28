import { useLibrary } from "@/context/LibraryContext";
import { BookCollection } from "@/components/books/BookCollection";
export function Ebooks({ onSelect }: { onSelect: (id: number) => void }) {
  const { books } = useLibrary();
  const collection = books.filter((b) => b.format === "Ebook");
  return <BookCollection books={collection} onSelect={onSelect} />;
}
