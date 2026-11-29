export interface Libro {
  id: number;
  titulo: string;
  anio: number;
  descripcion?: string | null;
  autor_nombre: string;
  autor_detalles?: null | string;
  categoria_nombre: string;
  tipo_lectura_id: number;
  estado: string;
  inicio_lectura: string;
  fin_lectura: string;
  calificacion: number;
  pagina_actual: number;
  segundo_actual: number;
  resena: string;
  portada_url: string;
  creado_en: string;
  tipo_lectura_nombre: string
}

export interface ListarLibros {
  succes: boolean,
  message: string,
  data: {
    libros: Libro[];
    total: number;
    pagina: number;
    limite: number;
  }
}

