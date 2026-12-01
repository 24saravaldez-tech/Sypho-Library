import { PaginatedBooks } from "@/components/books/PaginatedBooks";
export function Discontinued({ onSelect }: { onSelect: (id: number) => void }) {

  return <PaginatedBooks filters={{ estado: "ABANDONADO" }} onSelect={onSelect} />;
}
