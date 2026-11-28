import { BookOpen, Palette, Coffee, Sparkles, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, type FormEvent } from "react";
export function Login({
  onLogin,
  onAppearance,
}: {
  onLogin: () => void;
  onAppearance: () => void;
}) {
  const [loginError, setLoginError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (
      data.get("email") === "sypho@test.com" &&
      data.get("password") === "holamundo123"
    ) {
      onLogin();
      setLoginError("");
    } else
      setLoginError(
        "Revisa tus datos. Usa el correo y la contraseña de demostración.",
      );
  }
  return (
    <main className="login-page">
      <div className="lib-shelf l" aria-hidden />
      <div className="lib-shelf r" aria-hidden />
      <span className="lib-lantern a" aria-hidden />
      <span className="lib-lantern b" aria-hidden />
      <span className="lib-motes" aria-hidden />
      <Button
        variant="ghost"
        className="login-appearance"
        onClick={() => onAppearance()}
      >
        <Palette size={17} /> Apariencia
      </Button>
      <div className="open-book">
        <div className="login-story page page-left">
          <a className="brand" href="#">
            <span className="brand-icon">
              <BookOpen size={24} />
            </span>
            <span>
              sypho<span className="brand-dot">.</span>
              <small>LIBRARY</small>
            </span>
          </a>
          <span className="eyebrow">
            <Coffee size={16} /> TU PEQUEÑO REFUGIO LITERARIO
          </span>
          <h1>
            Entre páginas,
            <br />
            encuentra tu lugar.
          </h1>
          <p>
            Las historias que te acompañan merecen un espacio tan especial como
            ellas.
          </p>
          <div className="login-quote">
            “Siempre imaginé que el paraíso sería algún tipo de biblioteca.”
            <span>JORGE LUIS BORGES</span>
          </div>
        </div>
        <div className="login-panel page page-right">
        <div className="login-form-wrap">
          <span className="welcome-icon">
            <Coffee size={28} />
          </span>
          <span className="eyebrow">QUÉ BUENO TENERTE AQUÍ</span>
          <h2>
            Tu próxima historia
            <br />
            te está esperando.
          </h2>
          <p>Entra y vuelve a tu rincón favorito.</p>
          <form onSubmit={login}>
            <label>
              Correo electrónico
              <input
                name="email"
                type="email"
                placeholder="tu@correo.com"
                autoComplete="username"
                required
                onChange={() => setLoginError("")}
              />
            </label>
            <label>
              Contraseña
              <div className="password-input">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Tu contraseña"
                  autoComplete="current-password"
                  required
                  onChange={() => setLoginError("")}
                />
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>
            {loginError && (
              <p role="alert" className="form-error">
                {loginError}
              </p>
            )}
            <Button type="submit" className="login-submit">
              Entrar a mi biblioteca <BookOpen size={17} />
            </Button>
          </form>
          <div className="demo-note">
            <Sparkles size={18} />
            <div>
              <strong>Estás en la versión de demostración</strong>
              <span>
                Correo: <b>sypho@test.com</b>
                <br />
                Contraseña: <b>holamundo123</b>
              </span>
            </div>
          </div>
        </div>
        <span className="login-bottom">
          Un espacio para tus libros. Y para ti.
        </span>
      </div>
      </div>
    </main>
  );
}