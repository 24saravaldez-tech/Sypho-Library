import { useState } from "react";
import { LibraryProvider } from "@/context/LibraryContext";
import { LibraryLayout } from "@/components/layout/LibraryLayout";
import { ReadingPageHeading } from "@/components/books/ReadingPageHeading";
import {
  AppearanceProvider,
  useAppearance,
} from "@/features/Appearance/AppearanceProvider";
import { Login } from "@/features/Login/Login";
import { AllBooks } from "@/features/AllBooks/AllBooks";
import { Favorites } from "@/features/Favorites/Favorites";
import { ReadingNow } from "@/features/ReadingNow/ReadingNow";
import { Discontinued } from "@/features/Discontinued/Discontinued";
import { Ratings } from "@/features/Ratings/Ratings";
import { AudioBooks } from "@/features/AudioBooks/AudioBooks";
import { Ebooks } from "@/features/Ebooks/Ebooks";
import { PhysicalBooks } from "@/features/PhysicalBooks/PhysicalBooks";
import { Authors } from "@/features/Authors/Authors";
import { Genres } from "@/features/Genres/Genres";
import { RegisterReading } from "@/features/RegisterReading/RegisterReading";
import { BookDetails } from "@/features/BookDetails/BookDetails";

const readingPages = {
  "Mis lecturas": AllBooks,
  "Mis favoritos": Favorites,
  "Leyendo ahora": ReadingNow,
  Descontinuados: Discontinued,
  Calificaciones: Ratings,
  Audiolibros: AudioBooks,
  Ebooks: Ebooks,
  "Libros físicos": PhysicalBooks,
};
export default function App() {
  return (
    <AppearanceProvider>
      <LibraryProvider>
        <LibraryApp />
      </LibraryProvider>
    </AppearanceProvider>
  );
}
function LibraryApp() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [page, setPage] = useState("Mis lecturas");
  const [newBook, setNewBook] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const { openAppearance } = useAppearance();
  if (!loggedIn)
    return (
      <Login onLogin={() => setLoggedIn(true)} onAppearance={openAppearance} />
    );
  const ReadingPage = readingPages[page as keyof typeof readingPages];
  return (
    <LibraryLayout
      page={page}
      onNavigate={setPage}
      onLogout={() => {
        setLoggedIn(false);
        setSelected(null);
        setNewBook(false);
      }}
    >
      {page === "Autores" ? (
        <Authors />
      ) : page === "Géneros" ? (
        <Genres />
      ) : (
        <>
          <ReadingPageHeading
            title={page}
            onRegister={() => setNewBook(true)}
          />
          <ReadingPage
            key={page}
            onSelect={setSelected}
            onReadingNow={() => setPage("Leyendo ahora")}
          />
        </>
      )}
      <RegisterReading
        open={newBook}
        onOpenChange={setNewBook}
        onSaved={() => setPage("Mis lecturas")}
      />
      <BookDetails id={selected} onClose={() => setSelected(null)} />
    </LibraryLayout>
  );
}
