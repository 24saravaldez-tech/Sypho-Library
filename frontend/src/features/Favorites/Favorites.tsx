import { PaginatedBooks } from "@/components/books/PaginatedBooks";
export function Favorites({ onSelect }: { onSelect: (id: number) => void }) {

  return <PaginatedBooks filters={{ favorito: true }} onSelect={onSelect} />;
}
