import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
const descriptions: Record<string, string> = {
  "Mis lecturas": "Historias que empiezas, mundos que se quedan contigo.",
  "Leyendo ahora": "Una pausa, una página, un mundo por descubrir.",
  "Mis favoritos": "Esas historias a las que siempre quieres volver.",
  Descontinuados: "Está bien dejar una historia para otro momento.",
  Calificaciones: "Lo que cada historia dejó en ti.",
};
export function ReadingPageHeading({
  title,
  onRegister,
}: {
  title: string;
  onRegister: () => void;
}) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">TU MUNDO, ENTRE PÁGINAS</span>
        <h1>
          {title}
          <span className="heading-dot">.</span>
        </h1>
        <p>
          {descriptions[title] ??
            "Tu próxima historia, en tu formato favorito."}
        </p>
      </div>
      <Button onClick={onRegister}>
        <Plus size={18} /> Registrar lectura
      </Button>
    </div>
  );
}
