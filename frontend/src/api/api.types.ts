export type EstadoLectura = "PENDIENTE" | "EN_CURSO" | "TERMINADO" | "ABANDONADO";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface Libro {
  id: number;
  titulo: string;
  anio: number;
  descripcion?: string | null;
  autor_id: number;
  categoria_id: number;
  autor_nombre: string;
  autor_detalles?: string | null;
  categoria_nombre: string;
  tipo_lectura_id: number;
  estado: EstadoLectura;
  inicio_lectura: string | null;
  fin_lectura: string | null;
  calificacion: number | null;
  pagina_actual: number | null;
  segundo_actual?: number | null;
  resena?: string | null;
  portada_url?: string | null;
  creado_en: string;
  tipo_lectura_nombre: string;
  favorito: boolean;
}

export interface SeguimientoLibro {
  tipo_lectura_id?: number;
  estado?: EstadoLectura;
  inicio_lectura?: string | null;
  fin_lectura?: string | null;
  calificacion?: number | null;
  pagina_actual?: number | null;
  segundo_actual?: number | null;
  resena?: string | null;
  portada_url?: string | null;
}

export interface DatosLibro extends SeguimientoLibro {
  titulo: string;
  anio: number;
  descripcion: string | null;
  autor_id: number;
  categoria_id: number;
}

// Las escrituras devuelven el registro de Prisma, sin los nombres de relaciones del DTO.
export interface RegistroLibro extends DatosLibro {
  id: number;
  tipo_lectura_id: number;
  favorito: boolean;
  creado_en: string;
  actualizado_en: string;
}

export interface Pagina<T> {
  data: T[];
  total: number;
  pagina: number;
  limite: number;
}

export type ListarLibros = ApiResponse<PaginaLibros>;

export interface Autor {
  id: number;
  nombre: string;
  detalles: string | null;
  libro?: { id: number }[];
}

export interface Categoria {
  id: number;
  nombre: string;
  _count?: { libro: number };
}

export interface TipoLectura {
  id: number;
  codigo: string;
  nombre: string;
}

export interface FiltrosLibros {
  pagina?: number;
  limite?: number;
  buscar?: string;
  autor_id?: number;
  estado?: EstadoLectura;
  tipo_lectura_id?: number;
  favorito?: boolean;
  calificacionMin?: number;
  ordenarPor?: "titulo" | "anio" | "categoria_id" | "id" | "calificacion";
  orden?: "asc" | "desc";
}

export interface ResumenLibros {
  total: number;
  leyendo: number;
  terminados: number;
  favoritos: number;
  calificacionMedia: number | null;
}
export interface PaginaLibros {
  libros: Libro[];
  total: number;
  pagina: number;
  limite: number;
  resumen: ResumenLibros;
}
