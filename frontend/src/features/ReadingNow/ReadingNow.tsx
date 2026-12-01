import { PaginatedBooks } from "@/components/books/PaginatedBooks";
export function ReadingNow({ onSelect }: { onSelect: (id: number) => void }) {

  return <PaginatedBooks filters={{ estado: "EN_CURSO" }} onSelect={onSelect} />;
}
