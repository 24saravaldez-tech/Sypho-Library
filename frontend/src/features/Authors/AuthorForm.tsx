import { apiErrorMessage } from "@/api/pagination";
import { useState, type FormEvent } from "react";
import { Plus, Feather } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useLibrary } from "@/context/LibraryContext";
import type { Author } from "./model";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (author: Author) => void;
};
export function AuthorForm({ open, onOpenChange, onCreated }: Props) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Un nuevo autor"
      description="Conoce a quienes dan vida a tus historias."
    >
      {open && (
        <AuthorFields
          onClose={() => onOpenChange(false)}
          onCreated={onCreated}
        />
      )}
    </Dialog>
  );
}
function AuthorFields({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated?: Props["onCreated"];
}) {
  const { addAuthor, notify } = useLibrary();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    if (!name) {
      setError("Escribe el nombre del autor o autora.");
      return;
    }
    setSaving(true);
    try {
      const author = await addAuthor(name, String(data.get("biography")));
      onCreated?.(author);
      onClose();
      notify(`Autor añadido: ${author.name}.`);
    } catch (error) {
      setError(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }
  return (
    <form className="reading-form" onSubmit={submit}>
      <div className="form-intro">
        <Feather size={20} />
        <span>Detrás de cada historia hay una voz que merece un lugar.</span>
      </div>
      <label>
        Nombre del autor o autora
        <input
          name="name"
          autoComplete="off"
          placeholder="Ej. Isabel Allende"
          required
          maxLength={100}
          onChange={() => setError("")}
        />
      </label>
      <label>
        Biografía <span className="optional">(opcional)</span>
        <textarea
          name="biography"
          rows={4}
          placeholder="Unas palabras sobre su vida o su obra…"
          maxLength={2000}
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
          <Plus size={17} /> Guardar autor
        </Button>
      </div>
    </form>
  );
}
