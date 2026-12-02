import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { app } from "../src/index.js";
import { prisma } from "../src/lib/prisma.js";

test("la API responde 400 por campo y admite biografías de 2000 caracteres", async () => {
    const server = app.listen(0, "127.0.0.1");
    const undo: (() => void)[] = [];
    const replace = (target: object, name: string, value: unknown) => {
        const original = Reflect.get(target, name); Reflect.set(target, name, value);
        undo.push(() => { Reflect.set(target, name, original); });
    };
    try {
        await once(server, "listening");
        const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/sypho-library`;
        let saved: Record<string, unknown> = {};
        replace(prisma.autor, "findFirst", async () => null);
        replace(prisma.autor, "create", async ({ data }: { data: Record<string, unknown> }) => { saved = data; return { id: 1, ...data }; });
        replace(prisma.libro, "findUnique", async () => { throw new Error("No debe llegar a la base con una petición inválida."); });
        for (const [path, method, body] of [
            ["/books/new", "POST", { tipo_lectura_id: 1 }],
            ["/books/update/1", "PATCH", { pagina_actual: -1 }],
            ["/books/update/0", "PATCH", { pagina_actual: 1 }],
            ["/authors/new", "POST", { nombre: "Autor", descripcion: "a".repeat(2001) }],
            ["/categories/new", "POST", { nombre: " " }],
        ] as const) {
            const response = await fetch(base + path, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
            assert.equal(response.status, 400, path);
            const result = await response.json();
            assert.equal(result.success, false);
            assert.ok(result.errors[0].campo);
        }
        for (const path of ["/books/all?pagina=0", "/books/abc", "/authors/all?limite=0", "/categories/all?orden=otro"]) {
            assert.equal((await fetch(base + path)).status, 400, path);
        }
        const response = await fetch(base + "/authors/new", { method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nombre: "  Autora  ", descripcion: "a".repeat(2000) }) });
        assert.equal(response.status, 201);
        assert.equal(saved.nombre, "Autora");
        assert.equal(String(saved.detalles).length, 2000);
    } finally {
        for (const restore of undo.reverse()) restore();
        server.closeAllConnections();
        await new Promise<void>(resolve => server.close(() => resolve()));
    }
});
