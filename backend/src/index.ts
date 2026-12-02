import express from "express";
import { LibrosRouter } from "./modules/libros/libros.routes.js";
import { manejarErrores } from "./middlewares/manejoErrores.js";
import { AutoresRouter } from "./modules/autores/autores.routes.js";
import { CategoriasRouter } from "./modules/categorias/categorias.routes.js";
import { prisma } from "./lib/prisma.js";

import { CoverRouter, coversDirectory } from "./modules/libros/libros.cover.js";

const app = express()
// src/app.ts
import cors from 'cors';

app.use(cors({ origin: 'http://localhost:5173' }));

//app.use(process.env.PORT || "http://localhost:5173")
app.use(express.json({ limit: "1mb" }))

app.use('/uploads/covers', express.static(coversDirectory, { dotfiles: 'deny' }))
app.use('/api/sypho-library/books', CoverRouter)
app.use('/api/sypho-library/books', LibrosRouter)
app.use('/api/sypho-library/authors', AutoresRouter)
app.use('/api/sypho-library/categories', CategoriasRouter)

// Es un catalogo chiquito. Se llena en la migracion y aqui solo lo consultamos.
app.get('/api/sypho-library/reading-types', async (_req, res) => {
    const tipos = await prisma.tipo_lectura.findMany({ orderBy: { id: "asc" } })
    return res.json({ success: true, message: "Tipos de lectura disponibles.", data: tipos })
})

app.use(manejarErrores) //midleware de errores
export { app }
