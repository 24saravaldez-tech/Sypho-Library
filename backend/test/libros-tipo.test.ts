import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import type { Request, Response } from "express";
import type { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../src/lib/prisma.js";
import { obtenerTodosLibros } from "../src/modules/libros/libros.service.js";
import { LibrosController } from "../src/modules/libros/libros.controller.js";

const restore: (() => void)[] = [];
function replaceMethod(target: object, name: string, replacement: unknown) {
    const original = Reflect.get(target, name);
    Reflect.set(target, name, replacement);
    restore.push(() => { Reflect.set(target, name, original); });
}
function restaurar() { for (const undo of restore.splice(0).reverse()) undo(); }
afterEach(restaurar);

function capturarConsultas() {
    const listado: Prisma.libroFindManyArgs[] = [];
    const conteo: Prisma.libroCountArgs[] = [];
    replaceMethod(prisma.libro, "findMany", async (args: Prisma.libroFindManyArgs) => { listado.push(args); return []; });
    replaceMethod(prisma.libro, "count", async (args: Prisma.libroCountArgs) => { conteo.push(args); return 0; });
    replaceMethod(prisma.libro, "groupBy", async () => []);
    replaceMethod(prisma.libro, "aggregate", async () => ({ _avg: { calificacion: null } }));
    return { listado, conteo };
}

test("filtra por nombre exacto sin distinguir mayúsculas antes de contar y paginar", async () => {
    const { listado, conteo } = capturarConsultas();
    await obtenerTodosLibros({
        tipo_lectura_nombre: " audiolibro ", tipo_lectura_id: 99,
        estado: "EN_CURSO", ordenarPor: "titulo", orden: "asc", pagina: 2, limite: 5,
    });
    const where = {
        tipo_lectura: { nombre: { equals: "audiolibro", mode: "insensitive" } },
        estado: "EN_CURSO",
    };
    assert.deepEqual(listado[0]?.where, where);
    assert.deepEqual(conteo[0]?.where, where);
    assert.equal(listado[0]?.skip, 5);
    assert.equal(listado[0]?.take, 5);
});

test("los endpoints por tipo aplican el código del catálogo y conservan los filtros", async () => {
    for (const [handler, codigo] of [
        [LibrosController.obtenerLibrosFisicos, "FISICO"],
        [LibrosController.obtenerLibrosDigitales, "DIGITAL"],
        [LibrosController.obtenerAudiolibros, "AUDIOLIBRO"],
    ] as const) {
        const { listado } = capturarConsultas();
        const req = { params: {}, query: { pagina: "2", limite: "5", autor_id: "7", tipo_lectura_id: "99" } } as unknown as Request;
        const res = { status: () => res, json: () => res } as unknown as Response;
        await handler(req, res);
        assert.deepEqual(listado[0]?.where, {
            autor_id: 7, tipo_lectura: { codigo },
        });
        assert.equal(listado[0]?.skip, 5);
        restaurar();
    }
});

test("el nombre de la ruta tiene prioridad sobre el nombre del query", async () => {
    const { listado } = capturarConsultas();
    const req = {
        params: { tipo_lectura_nombre: "Digital" },
        query: { tipo_lectura_nombre: "Audiolibro" },
    } as unknown as Request;
    const res = { status: () => res, json: () => res } as unknown as Response;
    await LibrosController.obtenerTodosLibros(req, res);
    assert.deepEqual(listado[0]?.where, {
        tipo_lectura: { nombre: { equals: "Digital", mode: "insensitive" } },
    });
});
