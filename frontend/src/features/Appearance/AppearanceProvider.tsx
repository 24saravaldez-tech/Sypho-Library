import { Check } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { themes } from "@/data/demo";
const AppearanceContext = createContext<{
  theme: (typeof themes)[number];
  openAppearance: () => void;
} | null>(null);
function readTheme() {
  try {
    const saved = localStorage.getItem("sypho-theme");
    return themes.some((t) => t.id === saved) ? saved! : "coffee";
  } catch {
    return "coffee";
  }
}
export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState(readTheme);
  const [appearance, setAppearance] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("sypho-theme", theme);
    } catch {
      /* El tema funciona sin almacenamiento. */
    }
  }, [theme]);
  return (
    <AppearanceContext.Provider
      value={{
        theme: themes.find((t) => t.id === theme)!,
        openAppearance: () => setAppearance(true),
      }}
    >
      {children}{" "}
      <Dialog
        open={appearance}
        onOpenChange={setAppearance}
        title="Tu biblioteca, tu ambiente"
        description="Elige el lugar donde quieres perderte entre páginas."
        className="theme-dialog"
      >
        <div className="theme-options">
          {themes.map((t) => (
            <button
              key={t.id}
              className={`theme-option ${theme === t.id ? "selected" : ""}`}
              onClick={() => setTheme(t.id)}
              aria-pressed={theme === t.id}
            >
              <div className="theme-swatch" style={{ background: t.colors[0] }}>
                <div style={{ background: t.colors[1] }} />
                <i style={{ background: t.colors[2] }} />
                <span style={{ background: t.colors[1] }} />
                {theme === t.id && (
                  <b>
                    <Check size={15} />
                  </b>
                )}
              </div>
              <strong>{t.name}</strong>
              <small>{t.detail}</small>
            </button>
          ))}
        </div>
        <p className="theme-footnote">
          <Check size={14} /> Tu elección se guarda automáticamente en este
          navegador.
        </p>
      </Dialog>
    </AppearanceContext.Provider>
  );
}
export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error("Falta AppearanceProvider");
  return context;
}
