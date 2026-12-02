import { Router } from "express";
import { LibrosController } from "./libros.controller.js";

const LibrosRouter = Router()

LibrosRouter.get('/resumen', LibrosController.resumen)
LibrosRouter.get('/all', LibrosController.obtenerTodosLibros)
LibrosRouter.get('/tipo/:tipo_lectura_nombre', LibrosController.obtenerTodosLibros)
LibrosRouter.get('/fisicos', LibrosController.obtenerLibrosFisicos)
LibrosRouter.get('/digitales', LibrosController.obtenerLibrosDigitales)
LibrosRouter.get('/audiolibros', LibrosController.obtenerAudiolibros)
LibrosRouter.get('/:id', LibrosController.obtenerLibroPOrId)
LibrosRouter.post('/new', LibrosController.crearLibro)
LibrosRouter.put('/update/:id', LibrosController.actualizarLibro)
LibrosRouter.patch('/update/:id', LibrosController.actualizarLibro)
LibrosRouter.patch('/favorite/:id', LibrosController.marcarFavoritoLibro)
LibrosRouter.delete('/delete/:id', LibrosController.eliminarLibro)

export { LibrosRouter }