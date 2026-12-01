import express, { Router } from "express";
import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { AppError } from "../../utils/erroresPersonalizados.js";
import { successResponse } from "../../utils/response.utils.js";

export const coversDirectory = fileURLToPath(new URL("../../../uploads/covers/", import.meta.url));

export function imageExtension(body: Buffer): string | undefined {
    if (body.length >= 8 && body.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "png";
    if (body.length >= 3 && body[0] === 255 && body[1] === 216 && body[2] === 255) return "jpg";
    if (body.length >= 12 && body.toString("ascii", 0, 4) === "RIFF" && body.toString("ascii", 8, 12) === "WEBP") return "webp";
    return undefined;
}

export const CoverRouter = Router();
CoverRouter.post("/cover", express.raw({ type: ["image/jpeg", "image/png", "image/webp"], limit: "5mb" }), async (req, res) => {
    const extension = Buffer.isBuffer(req.body) ? imageExtension(req.body) : undefined;
    if (!extension) throw new AppError("Selecciona una imagen PNG, JPEG o WebP válida.", 400);
    const filename = `${randomUUID()}.${extension}`;
    await mkdir(coversDirectory, { recursive: true });
    await writeFile(join(coversDirectory, filename), req.body, { flag: "wx" });
    res.status(201).json(successResponse({ url: `/uploads/covers/${filename}` }, "Portada subida."));
});
