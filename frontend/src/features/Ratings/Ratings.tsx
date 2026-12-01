import { PaginatedBooks } from "@/components/books/PaginatedBooks";
export function Ratings({ onSelect }: { onSelect: (id: number) => void }) {

  return <PaginatedBooks filters={{ calificacionMin: 1 }} onSelect={onSelect} />;
}
