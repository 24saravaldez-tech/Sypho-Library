import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { ZodError } from "zod";
import { crearLibroSchema, actualizarLibroSchema, autorSchema, categoriaSchema, idParamSchema, librosQuerySchema } from "../src/validation/schemas.js";
import { actualizarLibro, crearLibro, normalizarSeguimiento } from "../src/modules/libros/libros.service.js";
import { prisma } from "../src/lib/prisma.js";
import { manejarErrores } from "../src/middlewares/manejoErrores.js";
import type { Request, Response } from "express";

const base = { titulo: "Historia", anio: 2020, autor_id: 1, categoria_id: 2, tipo_lectura_id: 3 };
const restore: (() => void)[] = [];
function replace(target: object, name: string, value: unknown) {
    const original = Reflect.get(target, name); Reflect.set(target, name, value);
    restore.push(() => { Reflect.set(target, name, original); });
}
afterEach(() => { for (const undo of restore.splice(0).reverse()) undo(); });

test("rechaza tipos, rangos, textos largos y fechas inválidas antes de escribir", async () => {
    for (const changes of [
        { titulo: " " }, { titulo: 1 }, { anio: -1 }, { anio: 2.5 }, { autor_id: 0 }, { categoria_id: "2" },
        { tipo_lectura_id: null }, { estado: "INVALIDO" }, { calificacion: 6 }, { calificacion: -1 },
        { pagina_actual: -1 }, { segundo_actual: 1.5 }, { resena: "r".repeat(3001) },
        { descripcion: "n".repeat(2001) }, { inicio_lectura: "2026-02-30" },
        { inicio_lectura: "2026-11-30", fin_lectura: "2026-11-29" }, { portada_url: "javascript:alert(1)" },
    ]) {
        assert.equal(crearLibroSchema.safeParse({ ...base, ...changes }).success, false, JSON.stringify(changes).slice(0, 100));
    }
    let called = false;
    replace(prisma.libro, "findFirst", () => { called = true; throw new Error("No consultar"); });
    await assert.rejects(crearLibro({ ...base, calificacion: 99 }), ZodError);
    assert.equal(called, false);
    assert.equal(actualizarLibroSchema.safeParse({}).success, false);
    assert.equal(actualizarLibroSchema.safeParse({ pagina_actual: 0 }).success, true);
    assert.equal(crearLibroSchema.safeParse({ ...base, resena: "r".repeat(3000) }).success, true);
});

test("biografía admite 2000 caracteres; IDs y filtros rechazan entradas malformadas", () => {
    assert.equal(autorSchema.safeParse({ nombre: "Autor", descripcion: "a".repeat(2000) }).success, true);
    assert.equal(autorSchema.safeParse({ nombre: "Autor", descripcion: "a".repeat(2001) }).success, false);
    assert.equal(categoriaSchema.safeParse({ nombre: " " }).success, false);
    for (const id of ["0", "-1", "2.3", "abc", ["1", "2"]]) assert.equal(idParamSchema.safeParse({ id }).success, false);
    for (const query of [{ pagina: "0" }, { limite: "101" }, { favorito: "yes" }, { estado: "otro" }, { anioMin: "2020", anioMax: "1900" }]) {
        assert.equal(librosQuerySchema.safeParse(query).success, false);
    }
    assert.equal(librosQuerySchema.parse({ favorito: "false" }).favorito, false);
});

test("inicia, termina y reabre una lectura preservando las fechas de seguimiento", () => {
    const now = new Date("2026-11-30T02:00:00Z"); // Todavía es 29 en Guatemala.
    const started = normalizarSeguimiento({ ...base, estado: "EN_CURSO" }, undefined, now);
    assert.equal(started.inicio_lectura, "2026-11-29");
    assert.equal(started.fin_lectura, null);
    const finished = normalizarSeguimiento({ ...base, estado: "TERMINADO", inicio_lectura: "2026-11-20" },
        { estado: "EN_CURSO", inicio_lectura: "2026-11-20", fin_lectura: null }, now);
    assert.equal(finished.inicio_lectura, "2026-11-20");
    assert.equal(finished.fin_lectura, "2026-11-29");
    const reopened = normalizarSeguimiento({ ...finished, estado: "EN_CURSO" },
        { estado: "TERMINADO", inicio_lectura: finished.inicio_lectura ?? null, fin_lectura: finished.fin_lectura ?? null }, now);
    assert.equal(reopened.inicio_lectura, "2026-11-20");
    assert.equal(reopened.fin_lectura, null);
    const pending = normalizarSeguimiento({ ...finished, estado: "PENDIENTE" }, undefined, now);
    assert.equal(pending.inicio_lectura, null);
    assert.equal(pending.fin_lectura, null);
});

test("actualizar únicamente el progreso conserva las notas, reseña, favorito y fechas", async () => {
    const original = {
        id: 4, ...base, descripcion: "Notas privadas", resena: "La premisa", estado: "EN_CURSO", favorito: true,
        inicio_lectura: new Date("2026-11-20T00:00:00Z"), fin_lectura: null,
        calificacion: 4, pagina_actual: 10, segundo_actual: null, portada_url: null,
        creado_en: new Date("2026-11-01T00:00:00Z"), actualizado_en: new Date("2026-11-25T00:00:00Z"),
        autor: { nombre: "Autor", detalles: null }, categoria: { nombre: "Novela" }, tipo_lectura: { codigo: "FISICO", nombre: "Físico" },
    };
    replace(prisma.libro, "findUnique", async () => original);
    replace(prisma.libro, "findFirst", async () => original);
    replace(prisma.autor, "findUnique", async () => ({ id: 1 }));
    replace(prisma.categoria, "findUnique", async () => ({ id: 2 }));
    replace(prisma.tipo_lectura, "findUnique", async () => ({ id: 3, codigo: "FISICO" }));
    let saved: Record<string, unknown> = {};
    replace(prisma.libro, "update", async ({ data }: { data: Record<string, unknown> }) => { saved = data; return data; });
    await actualizarLibro(4, { pagina_actual: 25 });
    assert.equal(saved.pagina_actual, 25);
    assert.equal(saved.descripcion, "Notas privadas");
    assert.equal(saved.resena, "La premisa");
    assert.equal(saved.favorito, true);
    assert.deepEqual(saved.inicio_lectura, original.inicio_lectura);
    assert.equal(saved.fin_lectura, null);
});

test("el middleware devuelve 400 con errores por campo para Zod", () => {
    let status = 0;
    let result: { errors?: { campo: string }[] } = {};
    const res = { headersSent: false, status: (value: number) => { status = value; return res; }, json: (value: typeof result) => { result = value; return res; } } as unknown as Response;
    const parsed = crearLibroSchema.safeParse({ ...base, calificacion: 8 });
    assert.equal(parsed.success, false);
    if (!parsed.success) manejarErrores(parsed.error, {} as Request, res, () => {});
    assert.equal(status, 400);
    assert.equal(result.errors?.[0]?.campo, "calificacion");
});
