import { z } from "zod";
import { es } from "zod/locales";
z.config(es());

export const idSchema = z.number().int().positive().max(2147483647);
const queryInteger = z.union([z.string().regex(/^\d+$/, "Debe ser un entero positivo."), z.number()])
    .pipe(z.coerce.number<string | number>().int().min(1).max(2147483647));
export const idParamSchema = z.object({ id: queryInteger });
export const estadoSchema = z.enum(["PENDIENTE", "EN_CURSO", "TERMINADO", "ABANDONADO"]);
const texto = (max: number) => z.string().trim().max(max);
const fecha = z.iso.date().nullable().optional();
export const bookFields = z.object({
    titulo: texto(200).min(1, "Escribe el título del libro."),
    anio: z.number().int().min(1).max(9999),
    descripcion: texto(2000).nullable().optional(),
    autor_id: idSchema,
    categoria_id: idSchema,
    tipo_lectura_id: idSchema,
    estado: estadoSchema.optional(),
    inicio_lectura: fecha,
    fin_lectura: fecha,
    calificacion: z.number().int().min(0).max(5).nullable().optional(),
    pagina_actual: z.number().int().min(0).max(2147483647).nullable().optional(),
    segundo_actual: z.number().int().min(0).max(2147483647).nullable().optional(),
    resena: texto(3000).nullable().optional(),
    portada_url: texto(2048).refine(value => /^\/uploads\/covers\/[a-zA-Z0-9-]+\.(png|jpg|webp)$/.test(value)
        || /^https?:\/\//.test(value) && z.url().safeParse(value).success, "La URL de portada no es válida.").nullable().optional(),
    favorito: z.boolean().optional(),
}).strict();

function fechasCoherentes(data: { inicio_lectura?: string | null | undefined; fin_lectura?: string | null | undefined }, ctx: z.RefinementCtx) {
    if (data.inicio_lectura && data.fin_lectura && data.fin_lectura < data.inicio_lectura) {
        ctx.addIssue({ code: "custom", path: ["fin_lectura"], message: "La fecha de fin no puede ser anterior al inicio." });
    }
}
export const crearLibroSchema = bookFields.superRefine(fechasCoherentes);
export const actualizarLibroSchema = bookFields.partial().superRefine(fechasCoherentes)
    .refine(data => Object.keys(data).length > 0, "Envía al menos un campo para actualizar.");
export const autorSchema = z.object({ nombre: texto(150).min(1, "Escribe el nombre del autor."), descripcion: texto(2000).nullable().optional() }).strict();
export const categoriaSchema = z.object({ nombre: texto(150).min(1, "Escribe el nombre del género.") }).strict();
const queryText = texto(200).optional();
const boolQuery = z.enum(["true", "false"]).transform(value => value === "true");
export const catalogoQuerySchema = z.object({
    nombre: queryText, pagina: queryInteger.default(1), limite: queryInteger.pipe(z.number().max(100)).default(10),
    ordenarPor: z.literal("nombre").default("nombre"), orden: z.enum(["asc", "desc"]).default("asc"), todos: boolQuery.optional(),
});
export const librosQuerySchema = z.object({
    titulo: queryText, buscar: queryText, autor: queryText,
    autor_id: queryInteger.optional(), categoria_id: queryInteger.optional(), tipo_lectura_id: queryInteger.optional(),
    tipo_lectura_nombre: queryText, estado: estadoSchema.optional(), favorito: boolQuery.optional(),
    calificacionMin: z.union([z.string().regex(/^\d+$/), z.number()]).pipe(z.coerce.number<string | number>().int().min(0).max(5)).optional(),
    anio: queryInteger.pipe(z.number().max(9999)).optional(),
    anioMin: queryInteger.pipe(z.number().max(9999)).optional(), anioMax: queryInteger.pipe(z.number().max(9999)).optional(),
    ordenarPor: z.enum(["titulo", "categoria_id", "anio", "id", "calificacion"]).default("id"),
    orden: z.enum(["asc", "desc"]).default("asc"),
    pagina: queryInteger.default(1), limite: queryInteger.pipe(z.number().max(100)).default(10),
}).refine(data => data.anioMin === undefined || data.anioMax === undefined || data.anioMin <= data.anioMax,
    { path: ["anioMax"], message: "El año máximo no puede ser menor que el mínimo." });
