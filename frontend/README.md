# Sypho Library · Frontend

Diseño de biblioteca personal con React, TypeScript, Vite, Tailwind CSS y componentes UI con el patrón de shadcn/ui (Radix UI, CVA y utilidades de clases). No requiere iniciar el backend.

```bash
npm ci
npm run dev
```

Abre la dirección que muestra Vite (normalmente http://localhost:5173).

## Acceso de demostración

- Correo: `sypho@test.com`
- Contraseña: `holamundo123`

El login solo permite explorar la interfaz; no es un mecanismo de autenticación real.

## Pantallas e interacciones

Mis lecturas, leyendo ahora, descontinuados, calificaciones, favoritos y colecciones por formato (audiolibros, ebooks y físicos). Incluye búsqueda por título/autor, filtros de estado, ordenamiento, cuadrícula/lista y estados vacíos. Se puede registrar una lectura y abrir su detalle para cambiar el estado, progreso, calificación y favorito.

Las secciones Autores y Géneros permiten consultar el catálogo y agregar opciones personalizadas. Los formularios validan nombres vacíos y duplicados (sin distinguir mayúsculas, acentos o espacios repetidos). También están disponibles desde Registrar lectura: al guardar, la nueva opción queda seleccionada y se conserva el borrador del libro.

Los libros, autores, géneros y cambios viven en memoria y se restablecen al recargar. Solo la apariencia se guarda en `localStorage`. No se realizan peticiones a la API ni hay Redux, store, contratos del backend o pruebas de integración heredadas.

## Apariencia

Coffee & Books es el tema predeterminado. El selector Apariencia permite elegir Rosy Library, Jardín literario, Biblioteca nocturna, Editorial, Lavanda soñadora, Diario de lecturas y Galería de portadas. Está disponible desde el login y desde la biblioteca. Los temas definen variables CSS en `src/index.css`.

Las portadas son ilustraciones locales hechas con CSS. Las fuentes DM Sans y Lora se cargan desde Google Fonts; si no hay conexión se utilizan las fuentes de respaldo del sistema.

## Organización

- `src/App.tsx`: composición de proveedores, sesión estática y selección de pantalla.
- `src/features/Login/`: formulario y acceso de demostración.
- `src/features/AllBooks/`: colección completa, bienvenida y estadísticas.
- `src/features/Favorites/`, `ReadingNow/`, `Discontinued/`, `Ratings/`, `AudioBooks/`, `Ebooks/`, `PhysicalBooks/`: cada colección define su selección de libros; `ReadingNow` también contiene las tarjetas para continuar una lectura.
- `src/features/Authors/`: catálogo, formulario y modelo de autor.
- `src/features/Genres/`: catálogo, formulario y modelo de género.
- `src/features/RegisterReading/`: registro de lecturas y selección de autores y géneros.
- `src/features/BookDetails/`: detalle y edición temporal del estado, progreso, favorito y calificación.
- `src/features/Appearance/`: selector y persistencia del tema.
- `src/components/books/`: interfaz compartida de colección, búsqueda, filtros, vistas y estrellas.
- `src/components/layout/`: navegación y estructura común de la biblioteca.
- `src/context/LibraryContext.tsx`: datos temporales compartidos entre las features y avisos. No contiene llamadas a la API.
- `src/data/demo.ts`: libros ficticios y catálogo de temas.
- `src/components/BookCover.tsx`: portadas ilustradas.
- `src/components/ui/`: controles de interfaz reutilizables.
- `src/lib/`: utilidades de clases y comparación de nombres de catálogo.
- `src/index.css`: estilos, temas y adaptación a móvil.
- `components.json`: configuración y alias para añadir componentes de shadcn/ui.

Para conectar tu API, sustituye el estado de demostración por tu propia capa de datos. El frontend no incluye proxy ni dependencias del backend.

```bash
npm run build  # Comprueba TypeScript y crea dist/
npm run preview # Sirve la compilación
npm run lint   # Revisión estática
```
