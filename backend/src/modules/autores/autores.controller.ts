import type { Request, Response } from "express";
import { successResponse } from "../../utils/response.utils.js";
import { autorSchema, catalogoQuerySchema, idParamSchema } from "../../validation/schemas.js";
import { actualizarAutor, crearAutor, eliminarAutor, obtenerAutorPorId, obtenerTodosAutores } from "./autores.service.js";

export const AutoresController = {
    async obtenerTodosAutores(req: Request, res: Response) {
        return res.json(successResponse(await obtenerTodosAutores(catalogoQuerySchema.parse(req.query))));
    },
    async obtenerAutorPorId(req: Request, res: Response) {
        const { id } = idParamSchema.parse(req.params);
        return res.json(successResponse(await obtenerAutorPorId(id)));
    },
    async crearAutor(req: Request, res: Response) {
        const datos = autorSchema.parse(req.body);
        return res.status(201).json(successResponse(await crearAutor(datos.nombre, datos.descripcion ?? null)));
    },
    async actualizarAutor(req: Request, res: Response) {
        const { id } = idParamSchema.parse(req.params);
        const datos = autorSchema.parse(req.body);
        return res.json(successResponse(await actualizarAutor(id, datos.nombre, datos.descripcion ?? null)));
    },
    async eliminarAutor(req: Request, res: Response) {
        const { id } = idParamSchema.parse(req.params);
        return res.json(successResponse(await eliminarAutor(id)));
    },
};
