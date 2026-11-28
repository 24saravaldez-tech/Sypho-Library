import { useState, type FormEvent } from "react";
import { Plus, Tags } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useLibrary } from "@/context/LibraryContext";
import type { Genre } from "./model";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (genre: Genre) => void;
};
export function GenreForm({ open, onOpenChange, onCreated }: Props) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Un género muy tuyo"
      description="Crea una categoría para las historias que te gustan."
    >
      {open && (
        <GenreFields
          onClose={() => onOpenChange(false)}
          onCreated={onCreated}
        />
      )}
    </Dialog>
  );
}
function GenreFields({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated?: Props["onCreated"];
}) {
  const { addGenre, notify } = useLibrary();
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    if (!name) {
      setError("Escribe el nombre del género literario.");
      return;
    }
    const genre = addGenre(name, String(data.get("description")));
    if (!genre) {
      setError("Este género ya está en tu catálogo.");
      return;
    }
    onCreated?.(genre);
    onClose();
    notify(`Género añadido: ${genre.name}.`);
  }
  return (
    <form className="reading-form" onSubmit={submit}>
      <div className="form-intro">
        <Tags size={20} />
        <span>Hay tantos géneros como formas de perderse en un libro.</span>
      </div>
      <label>
        Nombre del género
        <input
          name="name"
          autoComplete="off"
          placeholder="Ej. Realismo mágico"
          required
          maxLength={80}
          onChange={() => setError("")}
        />
      </label>
      <label>
        Descripción <span className="optional">(opcional)</span>
        <textarea
          name="description"
          rows={4}
          placeholder="¿Qué tipo de historias encontrarás aquí?"
          maxLength={1000}
        />
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <p className="form-hint">
        Disponible en esta sesión y en el formulario de nueva lectura.
      </p>
      <div className="dialog-actions">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit">
          <Plus size={17} /> Guardar género
        </Button>
      </div>
    </form>
  );
}
