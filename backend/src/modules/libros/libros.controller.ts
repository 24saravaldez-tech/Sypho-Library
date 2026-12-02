import type { Request, Response } from "express";
import { actualizarLibro, crearLibro, eliminarLibro, marcarFavoritoLibro, obtenerLibroPOrId, obtenerTodosLibros, obtenerResumenLibros } from "./libros.service.js";
import { successResponse } from "../../utils/response.utils.js";
import { actualizarLibroSchema, crearLibroSchema, idParamSchema, librosQuerySchema } from "../../validation/schemas.js";

const listarLibros = (tipoLecturaCodigo?: string) => async (req: Request, res: Response) => {
    const filtros = librosQuerySchema.parse({ ...req.query, ...(req.params.tipo_lectura_nombre ? { tipo_lectura_nombre: req.params.tipo_lectura_nombre } : {}) });
    const resultado = await obtenerTodosLibros({ ...filtros, tipo_lectura_codigo: tipoLecturaCodigo });
    return res.json(successResponse(resultado, "Se obtuvieron los libros."));
};
export const LibrosController = {
    obtenerTodosLibros: listarLibros(),
    obtenerLibrosFisicos: listarLibros("FISICO"),
    obtenerLibrosDigitales: listarLibros("DIGITAL"),
    obtenerAudiolibros: listarLibros("AUDIOLIBRO"),
    async resumen(_req: Request, res: Response) { return res.json(successResponse(await obtenerResumenLibros())); },
    async obtenerLibroPOrId(req: Request, res: Response) {
        const { id } = idParamSchema.parse(req.params);
        return res.json(successResponse(await obtenerLibroPOrId(id), "Libro encontrado."));
    },
    async crearLibro(req: Request, res: Response) {
        return res.status(201).json(successResponse(await crearLibro(crearLibroSchema.parse(req.body)), "Libro registrado."));
    },
    async actualizarLibro(req: Request, res: Response) {
        const { id } = idParamSchema.parse(req.params);
        return res.json(successResponse(await actualizarLibro(id, actualizarLibroSchema.parse(req.body)), "Libro actualizado."));
    },
    async eliminarLibro(req: Request, res: Response) {
        const { id } = idParamSchema.parse(req.params);
        return res.json(successResponse(await eliminarLibro(id), "Libro eliminado."));
    },
    async marcarFavoritoLibro(req: Request, res: Response) {
        const { id } = idParamSchema.parse(req.params);
        return res.json(successResponse(await marcarFavoritoLibro(id), "Favorito actualizado."));
    },
};
