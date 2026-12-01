import { useLibrary } from "@/context/LibraryContext";
import { PaginatedBooks } from "@/components/books/PaginatedBooks";
export function AudioBooks({ onSelect }: { onSelect: (id: number) => void }) {
  const { readingTypes } = useLibrary();
  const typeId = readingTypes.find((type) => type.codigo === "AUDIOLIBRO")?.id;

  if (typeId === undefined) return <p>Cargando formato…</p>;
  return <PaginatedBooks filters={{ tipo_lectura_id: typeId }} onSelect={onSelect} />;
}
