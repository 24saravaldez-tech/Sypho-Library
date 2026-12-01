import { useEffect, useState } from "react";
import type { FiltrosLibros } from "@/api/api.types";
import { useGetAllBooksQuery } from "@/features/Services/BooksApi/BooksApi";
import { BookCollection } from "./BookCollection";
import { Button } from "@/components/ui/button";

export function PaginatedBooks({ filters = {}, title, onSelect }: {
  filters?: FiltrosLibros;
  title?: string;
  onSelect: (id: number) => void;
}) {
  const [pagina, setPagina] = useState(1);
  const [limite, setLimite] = useState(10);
  const [search, setSearch] = useState<FiltrosLibros>({ ordenarPor: "id", orden: "desc" });
  const { currentData: data, isFetching, isError } = useGetAllBooksQuery({ ...search, ...filters, pagina, limite });
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / limite));
  useEffect(() => {
    if (data && pagina > pages) setPagina(pages);
  }, [data, pagina, pages]);
  return (
    <div aria-busy={isFetching}>
      {isError && <p role="alert">No se pudieron cargar los libros.</p>}
      <BookCollection
        books={data?.libros ?? []} title={title} onSelect={onSelect}
        total={data?.total ?? 0} showStatusFilters={!filters.estado}
        onFiltersChange={(next) => { setSearch(next); setPagina(1); }}
        loading={isFetching && !data}
      />
      <nav className="books-pagination" aria-label="Paginación de libros">
        <Button variant="outline" disabled={pagina === 1 || isFetching} onClick={() => setPagina(pagina - 1)}>Anterior</Button>
        <span>Página {pagina} de {pages} · {data?.total ?? 0} libros</span>
        <Button variant="outline" disabled={isFetching || !data || pagina >= pages} onClick={() => setPagina(pagina + 1)}>Siguiente</Button>
        <label>Por página <select value={limite} onChange={(e) => { setLimite(Number(e.target.value)); setPagina(1); }}>
          <option value={10}>10</option><option value={20}>20</option><option value={50}>50</option>
        </select></label>
      </nav>
    </div>
  );
}
