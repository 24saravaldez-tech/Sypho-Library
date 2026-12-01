import { Link, useNavigate, useParams } from "react-router";
import { useGetAuthorQuery } from "@/features/Services/AuthosApi/AuthosApi";
import { PaginatedBooks } from "@/components/books/PaginatedBooks";

export function AuthorBooks() {
  const { authorId } = useParams<{ authorId: string }>();
  const id = Number(authorId);
  const valid = Number.isInteger(id) && id > 0;
  const navigate = useNavigate();
  const { currentData: author, isLoading, isError } = useGetAuthorQuery(id, { skip: !valid });
  if (!valid || isError) return <p role="alert">No se encontró el autor.</p>;
  if (isLoading || !author) return <p>Cargando autor…</p>;
  return <>
    <div className="page-heading">
      <div><Link to="/">Volver a la biblioteca</Link><h1>{author.nombre}</h1><p>{author.detalles}</p></div>
    </div>
    <PaginatedBooks key={id} title={`Libros de ${author.nombre}`} filters={{ autor_id: id }}
      onSelect={(bookId) => navigate(`/authors/${id}/books/${bookId}`)} />
  </>;
}
