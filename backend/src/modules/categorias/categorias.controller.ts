import type { Request, Response } from "express";
import { successResponse } from "../../utils/response.utils.js";
import { categoriaSchema, catalogoQuerySchema, idParamSchema } from "../../validation/schemas.js";
import { actualizarCategoria, crearCategoria, eliminarCategoria, obtenerCategoriaPorId, obtenerTodasLasCategorias } from "./categorias.service.js";

export const CategoriasController = {
    async obtenerTodasLasCategorias(req: Request, res: Response) {
        return res.json(successResponse(await obtenerTodasLasCategorias(catalogoQuerySchema.parse(req.query))));
    },
    async obtenerCategoriaPorId(req: Request, res: Response) {
        const { id } = idParamSchema.parse(req.params);
        return res.json(successResponse(await obtenerCategoriaPorId(id)));
    },
    async crearCategoria(req: Request, res: Response) {
        const datos = categoriaSchema.parse(req.body);
        return res.status(201).json(successResponse(await crearCategoria(datos.nombre)));
    },
    async actualizarCategoria(req: Request, res: Response) {
        const { id } = idParamSchema.parse(req.params);
        const datos = categoriaSchema.parse(req.body);
        return res.json(successResponse(await actualizarCategoria(id, datos.nombre)));
    },
    async eliminarCategoria(req: Request, res: Response) {
        const { id } = idParamSchema.parse(req.params);
        return res.json(successResponse(await eliminarCategoria(id)));
    },
};
