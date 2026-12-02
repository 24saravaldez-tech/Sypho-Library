import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "../src/lib/prisma.js";
import { obtenerTodosLibros, obtenerResumenLibros } from "../src/modules/libros/libros.service.js";
import { obtenerTodosAutores } from "../src/modules/autores/autores.service.js";
import { obtenerTodasLasCategorias } from "../src/modules/categorias/categorias.service.js";
import { imageExtension } from "../src/modules/libros/libros.cover.js";

const restore: (() => void)[] = [];
function replaceMethod(target: object, name: string, replacement: unknown) {
    const original = Reflect.get(target, name);
    Reflect.set(target, name, replacement);
    restore.push(() => { Reflect.set(target, name, original); });
}
afterEach(() => { for (const undo of restore.splice(0).reverse()) undo(); });

test("filtra por el ID exacto del autor antes de paginar y consulta el resumen global por separado", async () => {
    let options: Record<string, unknown> = {};
    replaceMethod(prisma.libro, "findMany", async (args: Record<string, unknown>) => { options = args; return []; });
    replaceMethod(prisma.libro, "count", async () => 21);
    replaceMethod(prisma.libro, "groupBy", async () => [
        { estado: "EN_CURSO", favorito: true, _count: { _all: 2 } },
        { estado: "TERMINADO", favorito: false, _count: { _all: 3 } },
    ]);
    replaceMethod(prisma.libro, "aggregate", async () => ({ _avg: { calificacion: 4.5 } }));
    replaceMethod(prisma, "$transaction", () => { throw new Error("El listado no debe abrir una transacción."); });
    const result = await obtenerTodosLibros({
        autor_id: 7, estado: "EN_CURSO", favorito: true, buscar: "cuento",
        ordenarPor: "titulo", orden: "asc", pagina: 2, limite: 10,
    });
    assert.equal(options.skip, 10);
    assert.equal(options.take, 10);
    assert.deepEqual(options.where, {
        autor_id: 7, estado: "EN_CURSO", favorito: true,
        OR: [
            { titulo: { contains: "cuento", mode: "insensitive" } },
            { autor: { nombre: { contains: "cuento", mode: "insensitive" } } },
            { tipo_lectura: { nombre: { contains: "cuento", mode: "insensitive" } } },
        ],
    });
    assert.equal(result.total, 21);
    assert.equal(result.pagina, 2);
    assert.deepEqual(await obtenerResumenLibros(), { total: 5, leyendo: 2, terminados: 3, favoritos: 2, calificacionMedia: 4.5 });
});

test("solo acepta firmas PNG, JPEG y WebP para las portadas", () => {
    assert.equal(imageExtension(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), "png");
    assert.equal(imageExtension(Buffer.from([255, 216, 255])), "jpg");
    assert.equal(imageExtension(Buffer.from("RIFF0000WEBP")), "webp");
    assert.equal(imageExtension(Buffer.from("<svg></svg>")), undefined);
    assert.equal(imageExtension(Buffer.alloc(0)), undefined);
});


test("los catálogos leen sus registros y totales sin abrir transacciones", async () => {
    replaceMethod(prisma, "$transaction", () => { throw new Error("El listado no debe abrir una transacción."); });
    let authorOptions: Record<string, unknown> = {};
    let categoryOptions: Record<string, unknown> = {};
    replaceMethod(prisma.autor, "findMany", async (args: Record<string, unknown>) => {
        authorOptions = args;
        return [{ id: 1, nombre: "Autor", detalles: null, libro: [] }];
    });
    replaceMethod(prisma.autor, "count", async () => 1);
    replaceMethod(prisma.categoria, "findMany", async (args: Record<string, unknown>) => {
        categoryOptions = args;
        return [{ id: 2, nombre: "Categoría", _count: { libro: 3 } }];
    });
    replaceMethod(prisma.categoria, "count", async () => 1);
    const options = { ordenarPor: "nombre", orden: "asc", pagina: 2, limite: 10 } as const;
    const [authors, categories] = await Promise.all([
        obtenerTodosAutores(options),
        obtenerTodasLasCategorias({ ...options, todos: true }),
    ]);
    assert.equal(authorOptions.skip, 10);
    assert.equal(authorOptions.take, 10);
    assert.equal(categoryOptions.skip, 0);
    assert.equal("take" in categoryOptions, false);
    assert.equal(authors.total, 1);
    assert.equal(categories.total, 1);
    assert.equal(categories.data[0]?._count.libro, 3);
});
