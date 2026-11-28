import { useLibrary } from "@/context/LibraryContext";
import { BookCollection } from "@/components/books/BookCollection";
export function PhysicalBooks({
  onSelect,
}: {
  onSelect: (id: number) => void;
}) {
  const { books } = useLibrary();
  const collection = books.filter((b) => b.format === "Físico");
  return <BookCollection books={collection} onSelect={onSelect} />;
}
