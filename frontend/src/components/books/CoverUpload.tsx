import { useState } from "react";
import { useUploadBookCoverMutation } from "@/features/Services/BooksApi/BooksApi";
import { apiErrorMessage } from "@/api/pagination";

export function coverUrl(path: string): string {
  return new URL(path, import.meta.env.VITE_API_URL).href;
}

export function CoverUpload({ value, onChange, onBusyChange }: {
  value: string | null;
  onChange: (value: string | null) => void;
  onBusyChange: (busy: boolean) => void;
}) {
  const [upload, { isLoading }] = useUploadBookCoverMutation();
  const [error, setError] = useState("");
  async function select(file?: File) {
    if (!file) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError("Selecciona una imagen PNG, JPEG o WebP de hasta 5 MB.");
      return;
    }
    onBusyChange(true);
    try { onChange(await upload(file).unwrap()); }
    catch (error) { setError(apiErrorMessage(error)); }
    finally { onBusyChange(false); }
  }
  return (
    <div className="cover-upload">
      <label>Portada del libro
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={isLoading}
          onChange={(event) => { void select(event.target.files?.[0]); event.target.value = ""; }} />
      </label>
      <small>PNG, JPEG o WebP · hasta 5 MB</small>
      {isLoading && <p role="status">Subiendo portada…</p>}
      {error && <p role="alert" className="form-error">{error}</p>}
      {value && <div>
        <img className="cover-upload-preview" src={coverUrl(value)} alt="Portada seleccionada" />
        <button type="button" disabled={isLoading} onClick={() => onChange(null)}>Quitar portada</button>
      </div>}
    </div>
  );
}
