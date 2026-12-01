import { apiErrorMessage } from "@/api/pagination";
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
  const [saving, setSaving] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    if (!name) {
      setError("Escribe el nombre del género literario.");
      return;
    }
    setSaving(true);
    try {
      const genre = await addGenre(name);
      onCreated?.(genre);
      onClose();
      notify(`Género añadido: ${genre.name}.`);
    } catch (error) {
      setError(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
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
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <p className="form-hint">
        Disponible en tu catálogo y en el formulario de nueva lectura.
      </p>
      <div className="dialog-actions">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={saving}>
          <Plus size={17} /> Guardar género
        </Button>
      </div>
    </form>
  );
}
