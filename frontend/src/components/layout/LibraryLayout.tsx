import {
  BookOpen,
  Library,
  Heart,
  Headphones,
  Tablet,
  BookMarked,
  Star,
  PauseCircle,
  Palette,
  LogOut,
  ChevronDown,
  Coffee,
  Menu,
  X,
  Leaf,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { UsersRound, Tags, type LucideIcon } from "lucide-react";
import { useLibrary } from "@/context/LibraryContext";
import { useAppearance } from "@/features/Appearance/AppearanceProvider";
const navigation: { label: string; icon: LucideIcon; section?: string }[] = [
  { label: "Mis lecturas", icon: Library },
  { label: "Leyendo ahora", icon: BookOpen },
  { label: "Descontinuados", icon: PauseCircle },
  { label: "Calificaciones", icon: Star },
  { label: "Mis favoritos", icon: Heart },
  { label: "Audiolibros", icon: Headphones, section: "FORMATOS" },
  { label: "Ebooks", icon: Tablet },
  { label: "Libros físicos", icon: BookMarked },
  { label: "Autores", icon: UsersRound, section: "CATÁLOGOS" },
  { label: "Géneros", icon: Tags },
];
export function LibraryLayout({
  page,
  onNavigate,
  onLogout,
  children,
}: {
  page: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
  children: ReactNode;
}) {
  const [mobileNav, setMobileNav] = useState(false);
  const { books } = useLibrary();
  const { theme: currentTheme, openAppearance } = useAppearance();
  const finished = books.filter((b) => b.status === "Terminado").length;
  function navigate(label: string) {
    onNavigate(label);
    setMobileNav(false);
  }
  return (
    <div className="app-shell">
      {mobileNav && (
        <button
          className="mobile-overlay"
          aria-label="Cerrar navegación"
          onClick={() => setMobileNav(false)}
        />
      )}
      <aside className={`sidebar ${mobileNav ? "is-open" : ""}`}>
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            navigate("Mis lecturas");
          }}
        >
          <span className="brand-icon">
            <BookOpen size={25} />
          </span>
          <span>
            sypho<span className="brand-dot">.</span>
            <small>LIBRARY</small>
          </span>
        </a>
        <button
          className="mobile-close icon-button"
          onClick={() => setMobileNav(false)}
          aria-label="Cerrar menú"
        >
          <X />
        </button>
        <p className="sidebar-label">MI BIBLIOTECA</p>
        <nav aria-label="Biblioteca">
          {navigation.map(({ label, icon: Icon, section }) => (
            <div key={label}>
              {section && (
                <p className="sidebar-label formats-label">{section}</p>
              )}
              <button
                className={`nav-item ${page === label ? "active" : ""}`}
                onClick={() => navigate(label)}
                aria-current={page === label ? "page" : undefined}
              >
                <Icon size={19} />
                <span>{label}</span>
                {["Mis lecturas", "Leyendo ahora", "Mis favoritos"].includes(
                  label,
                ) && (
                  <small>
                    {label === "Mis lecturas"
                      ? books.length
                      : label === "Leyendo ahora"
                        ? books.filter((b) => b.status === "Leyendo").length
                        : books.filter((b) => b.favorite).length}
                  </small>
                )}
              </button>
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="reading-goal">
            <span>
              <Leaf size={17} /> Un libro a la vez
            </span>
            <strong>Tu reto de lectura</strong>
            <div className="goal-count">
              <b>{finished}</b>
              <span>/ 12 libros</span>
              <span>{Math.min(100, Math.round((finished / 12) * 100))}%</span>
            </div>
            <div className="progress-track">
              <i
                style={{
                  width: `${Math.min(100, (finished / 12) * 100)}%`,
                }}
              />
            </div>
            <p>Cada página cuenta. Sigue así.</p>
          </div>
          <button className="theme-sidebar" onClick={() => openAppearance()}>
            <span
              className="theme-mini"
              style={{ background: currentTheme.colors[1] }}
            >
              <Palette size={16} />
            </span>
            <span>
              <small>Tu ambiente</small>
              <strong>{currentTheme.name}</strong>
            </span>
            <ChevronDown size={15} />
          </button>
          <div className="user-profile">
            <span className="avatar">S</span>
            <span>
              <strong>Sypho</strong>
              <small>Mi rincón de lectura</small>
            </span>
            <button
              className="icon-button"
              aria-label="Cerrar sesión"
              onClick={() => {
                onLogout();
              }}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-menu"
              aria-label="Abrir menú"
              onClick={() => setMobileNav(true)}
            >
              <Menu />
            </button>
            <span>Mi biblioteca</span>
            <span className="breadcrumb-divider">/</span>
            <strong>{page}</strong>
          </div>
          <div className="topbar-right">
            <span className="quiet-note">
              <Coffee size={16} /> Un buen día para leer
            </span>
            <button
              className="icon-button"
              aria-label="Cambiar apariencia"
              onClick={() => openAppearance()}
            >
              <Palette size={19} />
            </button>
            <span className="avatar avatar-small">S</span>
          </div>
        </header>
        <main className="library-main">
          {children}{" "}
          <footer className="library-footer">
            <span>
              <BookOpen size={15} /> Tu vida, contada en libros.
            </span>
            <span>
              Sypho Library <i>·</i> Hecho para leer a tu ritmo
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
