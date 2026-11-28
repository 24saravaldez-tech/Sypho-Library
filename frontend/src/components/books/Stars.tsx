import { Star } from "lucide-react";

export function Stars({
  value,
  onChange,
}: {
  value: number;
  onChange?: (rating: number) => void;
}) {
  return (
    <div className="stars" aria-label={`${value} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <button
            type="button"
            key={n}
            aria-label={`Calificar con ${n} estrellas`}
            onClick={() => onChange(n)}
          >
            <Star size={22} fill={n <= value ? "currentColor" : "none"} />
          </button>
        ) : (
          <Star
            key={n}
            size={13}
            fill={n <= value ? "currentColor" : "none"}
            className={n > value ? "star-empty" : ""}
          />
        ),
      )}
    </div>
  );
}
