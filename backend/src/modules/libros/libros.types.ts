import type { EstadoLectura } from "../../../generated/prisma/enums.js";
import type { z } from "zod";
import type { crearLibroSchema, actualizarLibroSchema } from "../../validation/schemas.js";
export type DatosCrearLibro = z.output<typeof crearLibroSchema>;
export type DatosActualizarLibro = z.output<typeof actualizarLibroSchema>;

// FiltrosLibros es un tipo o INTERFACE que es la descripcion de como deber ser un objeto en concreto. 
// Y aqui se pueden marcar campos como opcionales
export type FiltrosLibros = {
    titulo?: string | undefined
    autor_id?: number | undefined
    buscar?: string | undefined
    favorito?: boolean | undefined
    calificacionMin?: number | undefined
    autor?: string | undefined
    categoria_id?: number | undefined
    tipo_lectura_id?: number | undefined
    tipo_lectura_nombre?: string | undefined
    tipo_lectura_codigo?: string | undefined
    estado?: EstadoLectura | undefined
    anio?: number | undefined
    anioMin?: number | undefined
    anioMax?: number | undefined
    ordenarPor: "titulo" | "categoria_id" | "anio" | "id" | "calificacion" //para que no se permitan otros campos de filtros que no sean titulo o anio
    //una cosilla interesante de titulo | anio: se le llama 'union de textos exactos'
    orden: "asc" | "desc" //la misma vaina de arriba
    pagina: number
    limite: number
} //que declare desde titulo hasta anio como opcionales. Desde ordenar para
//limite se manejaran por default pero desde el controlador 
// para que typescript no me haga tanto quilombo aqui :)


export type formatoParaLibro = {
    autor_id: number,
    categoria_id: number,
    id: number,
    titulo: string,
    anio: number,
    descripcion?: string | null,
    tipo_lectura_id: number,
    estado: string,
    inicio_lectura: string | null,
    fin_lectura: string | null,
    calificacion: number | null,
    pagina_actual: number | null,
    segundo_actual?: number | null,
    resena?: string | null,
    portada_url?: string | null,
    creado_en: string,
    actualizado_en: string,
    autor_nombre: string,
    autor_detalles?: string | null,
    categoria_nombre: string,
    tipo_lectura_nombre: string,
    tipo_lectura_codigo: string,
    favorito: boolean;
}

export type formatoParaAutor = {
    nombre: string,
    detalles?: string | null
}

export type formatoParaCategoria = {
    nombre: string
}

export type formatoParaTipoLectura = {
    codigo: string,
    nombre: string
}