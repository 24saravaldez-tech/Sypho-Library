import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { once } from "node:events";
import { readFile, unlink } from "node:fs/promises";
import { join, basename } from "node:path";
import type { AddressInfo } from "node:net";
import { CoverRouter, coversDirectory } from "../src/modules/libros/libros.cover.js";
import { manejarErrores } from "../src/middlewares/manejoErrores.js";

test("sube una portada, la sirve y rechaza formatos o tamaños incorrectos", async () => {
    const app = express();
    app.use("/books", CoverRouter);
    app.use("/uploads/covers", express.static(coversDirectory));
    app.use(manejarErrores);
    const server = app.listen(0, "127.0.0.1");
    let filename: string | undefined;
    try {
        await once(server, "listening");
        const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
        const image = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=", "base64");
        const response = await fetch(`${base}/books/cover`, { method: "POST", headers: { "Content-Type": "image/png" }, body: image });
        assert.equal(response.status, 201);
        const result = await response.json();
        filename = basename(result.data.url);
        assert.deepEqual(await readFile(join(coversDirectory, filename!)), image);
        const asset = await fetch(`${base}${result.data.url}`);
        assert.equal(asset.status, 200);
        assert.match(asset.headers.get("content-type") ?? "", /image\/png/);
        assert.deepEqual(Buffer.from(await asset.arrayBuffer()), image);
        const invalid = await fetch(`${base}/books/cover`, { method: "POST", headers: { "Content-Type": "image/png" }, body: "not an image" });
        assert.equal(invalid.status, 400);
        const oversized = await fetch(`${base}/books/cover`, { method: "POST", headers: { "Content-Type": "image/png" }, body: Buffer.alloc(5 * 1024 * 1024 + 1) });
        assert.equal(oversized.status, 413);
    } finally {
        server.closeAllConnections();
        await new Promise<void>((resolve) => server.close(() => resolve()));
        if (filename) await unlink(join(coversDirectory, filename));
    }
});
