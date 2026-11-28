export type Book = {
  id: number;
  title: string;
  author: string;
  genre: string;
  format: "Físico" | "Ebook" | "Audiolibro";
  status: "Leyendo" | "Terminado" | "Pendiente" | "Descontinuado";
  pages: number;
  progress: number;
  rating: number;
  favorite: boolean;
  cover: string;
  subtitle?: string;
  description: string;
};
export const initialBooks: Book[] = [
  {
    id: 1,
    title: "La biblioteca de la medianoche",
    author: "Matt Haig",
    genre: "Ficción",
    format: "Físico",
    status: "Leyendo",
    pages: 328,
    progress: 196,
    rating: 0,
    favorite: true,
    cover: "midnight",
    description:
      "Entre la vida y la muerte hay una biblioteca. Cada libro ofrece la posibilidad de probar otra vida que podrías haber vivido. Una historia para pensar en las decisiones, las oportunidades y todo lo que aún nos queda por descubrir.",
  },
  {
    id: 2,
    title: "El café de las leyendas",
    author: "Travis Baldree",
    genre: "Fantasía",
    format: "Ebook",
    status: "Leyendo",
    pages: 320,
    progress: 86,
    rating: 0,
    favorite: true,
    cover: "coffee",
    description:
      "Viv deja atrás su espada para abrir la primera cafetería de la ciudad. Una aventura acogedora sobre los nuevos comienzos, la amistad y el valor de construir una vida a tu manera.",
  },
  {
    id: 3,
    title: "Antes de que se enfríe el café",
    author: "Toshikazu Kawaguchi",
    genre: "Ficción",
    format: "Físico",
    status: "Terminado",
    pages: 272,
    progress: 272,
    rating: 5,
    favorite: true,
    cover: "before",
    description:
      "En un pequeño café de Tokio existe una silla que te permite viajar al pasado. Solo hay una condición: debes regresar antes de que se enfríe el café.",
  },
  {
    id: 4,
    title: "Los siete maridos de Evelyn Hugo",
    author: "Taylor Jenkins Reid",
    genre: "Romance",
    format: "Ebook",
    status: "Terminado",
    pages: 384,
    progress: 384,
    rating: 5,
    favorite: true,
    cover: "evelyn",
    description:
      "Una estrella de Hollywood decide contar por fin su historia. Detrás del glamour se esconde una vida de ambición, amistad y un amor que nunca pudo olvidar.",
  },
  {
    id: 5,
    title: "Hábitos atómicos",
    author: "James Clear",
    genre: "Desarrollo personal",
    format: "Audiolibro",
    status: "Terminado",
    pages: 336,
    progress: 336,
    rating: 4,
    favorite: false,
    cover: "atomic",
    description:
      "Pequeños cambios, resultados extraordinarios. Una invitación a descubrir cómo los hábitos cotidianos pueden transformar nuestra vida con el paso del tiempo.",
  },
  {
    id: 6,
    title: "El principito",
    author: "Antoine de Saint-Exupéry",
    genre: "Clásicos",
    format: "Físico",
    status: "Terminado",
    pages: 96,
    progress: 96,
    rating: 5,
    favorite: true,
    cover: "prince",
    description:
      "Un pequeño viajero nos recuerda la importancia de la amistad, la imaginación y las cosas esenciales que solo se pueden ver con el corazón.",
  },
  {
    id: 7,
    title: "La vida invisible de Addie LaRue",
    author: "V. E. Schwab",
    genre: "Fantasía",
    format: "Ebook",
    status: "Pendiente",
    pages: 544,
    progress: 0,
    rating: 0,
    favorite: false,
    cover: "addie",
    description:
      "Una joven hace un trato para vivir para siempre, pero queda condenada a ser olvidada por todos. Hasta que, trescientos años después, alguien recuerda su nombre.",
  },
  {
    id: 8,
    title: "Orgullo y prejuicio",
    author: "Jane Austen",
    genre: "Clásicos",
    format: "Físico",
    status: "Pendiente",
    pages: 448,
    progress: 0,
    rating: 0,
    favorite: false,
    cover: "pride",
    description:
      "Elizabeth Bennet y el señor Darcy descubren cuánto pueden esconder las primeras impresiones. Un clásico sobre el amor, los prejuicios y la independencia.",
  },
  {
    id: 9,
    title: "El bosque de la noche",
    author: "Melissa Albert",
    genre: "Fantasía",
    format: "Audiolibro",
    status: "Descontinuado",
    pages: 352,
    progress: 94,
    rating: 2,
    favorite: false,
    cover: "forest",
    description:
      "Un mundo de cuentos oscuros se cruza con la realidad. Una lectura de fantasía llena de secretos y caminos que parecen no llevar a ninguna parte.",
  },
  {
    id: 10,
    title: "La canción de Aquiles",
    author: "Madeline Miller",
    genre: "Romance",
    format: "Físico",
    status: "Terminado",
    pages: 384,
    progress: 384,
    rating: 5,
    favorite: true,
    cover: "achilles",
    description:
      "La leyenda de Aquiles contada a través de los ojos de Patroclo. Una historia de amistad, destino y amor en la antigua Grecia.",
  },
  {
    id: 11,
    title: "Una educación",
    author: "Tara Westover",
    genre: "Memorias",
    format: "Audiolibro",
    status: "Pendiente",
    pages: 480,
    progress: 0,
    rating: 0,
    favorite: false,
    cover: "education",
    description:
      "El relato de una joven que encuentra en los libros y la educación el camino para descubrir el mundo y escribir su propia historia.",
  },
  {
    id: 12,
    title: "La casa en el mar más azul",
    author: "TJ Klune",
    genre: "Fantasía",
    format: "Ebook",
    status: "Pendiente",
    pages: 496,
    progress: 0,
    rating: 0,
    favorite: false,
    cover: "sea",
    description:
      "Una isla, seis niños extraordinarios y una familia inesperada. Una historia luminosa sobre la aceptación y los lugares a los que pertenecemos.",
  },
];
export const themes = [
  {
    id: "coffee",
    name: "Coffee & Books",
    detail: "Un capítulo y un café, por favor.",
    colors: ["#f5efe6", "#79523d", "#c6a77a"],
  },
  {
    id: "rosy",
    name: "Rosy Library",
    detail: "Historias entre pétalos.",
    colors: ["#fff0f3", "#a34f70", "#dab0c2"],
  },
  {
    id: "garden",
    name: "Jardín literario",
    detail: "Un refugio para florecer.",
    colors: ["#f0f3e9", "#4c6b50", "#b78b68"],
  },
  {
    id: "night",
    name: "Biblioteca nocturna",
    detail: "Para un capítulo más.",
    colors: ["#202332", "#c7aa76", "#80739e"],
  },
  {
    id: "editorial",
    name: "Editorial",
    detail: "Cada historia, en primer plano.",
    colors: ["#faf9f6", "#272727", "#ab4d3e"],
  },
  {
    id: "lavender",
    name: "Lavanda soñadora",
    detail: "Un poquito de magia cotidiana.",
    colors: ["#f3effb", "#7a5ba1", "#e1ce8f"],
  },
  {
    id: "journal",
    name: "Diario de lecturas",
    detail: "Páginas que se vuelven recuerdos.",
    colors: ["#f4eddf", "#813f4c", "#7c8b9e"],
  },
  {
    id: "gallery",
    name: "Galería de portadas",
    detail: "Una colección muy tuya.",
    colors: ["#f0f1ef", "#306c5e", "#b4beb9"],
  },
];
