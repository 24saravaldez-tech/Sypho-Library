import { crearLibroSchema, actualizarLibroSchema } from "../../validation/schemas.js";
import type { Prisma } from "../../../generated/prisma/client.js"
import { prisma } from "../../lib/prisma.js"
import { ErrorDuplicado, ErrorNoEncontrado } from "../../utils/erroresPersonalizados.js"
import { librosDTO, librosFormateados } from "./libros.dto.js"
import type { DatosActualizarLibro, DatosCrearLibro, FiltrosLibros } from "./libros.types.js"
//Aprovechando el curso de Platzi y que por mensa hice mas trabajo del que debia,
//aplicare una interface para usar query en lugar de hacer un get 
//por cada tipo de filtro que deseo aplicar, para que no se alargue 
// mucho lo de los controllers y el servicio.

//Ademas, esta rama, develop, se quedara para mi, 
//o mas bien, para mantener mis notas personales. 
//No quiero perderlas, asi que, al finalizar el proyecto, 
//actualizare main con los cambios de develop pero 
//limpios de todos mis comentarios y dejandolo solo con la logica :3 

// La funking fk tambien hace de guardaespaldas en postgress. Esto sirve para dar un error entendible
// antes de intentar guardar un libro con un autor o categoria que no existe. Osease, que comprueba que la relacion
//exista y no la este imaginando (como yo :sad:)
const comprobarRelaciones = async (
    autor_id: number,
    categoria_id: number,
    tipo_lectura_id: number | null
) => {

    const [autor, categoria, tipo] = await Promise.all([
        //para que hacer un await por cada peticion si se puede usar Promise.all (gracias Claudio)
        prisma.autor.findUnique({
            where: { id: autor_id }
        }),

        prisma.categoria.findUnique({
            where: { id: categoria_id }
        }),

        tipo_lectura_id === null
            ? null
            : prisma.tipo_lectura.findUnique(
                { where: { id: tipo_lectura_id } })
    ])

    if (!autor) {
        throw new ErrorNoEncontrado("No existe el autor que busca.")
    }

    if (!categoria) {
        throw new ErrorNoEncontrado("No existe la categoria que busca.")
    }

    if (tipo_lectura_id !== null && !tipo) {
        throw new ErrorNoEncontrado("No existe el tipo de lectura que busca.")
    }
    return tipo;
}


export const obtenerTodosLibros = async (
    filtros: FiltrosLibros
) => {
    const {
        titulo,
        autor_id, buscar, favorito, calificacionMin,
        autor,
        categoria_id,
        tipo_lectura_id,
        tipo_lectura_nombre,
        tipo_lectura_codigo,
        estado,
        anio,
        anioMin,
        anioMax,
        ordenarPor,
        orden,
        pagina,
        limite } = filtros //es como el cocowash de aquel: primero pasa por la lavadora 
    //(el fliltro que decide su tipado) y yo los recibo ya todos manipulados :)

    const where: Prisma.libroWhereInput = {}
    if (autor_id !== undefined) where.autor_id = autor_id
    if (favorito !== undefined) where.favorito = favorito
    if (calificacionMin !== undefined) where.calificacion = { gte: calificacionMin }
    if (buscar) where.OR = [
        { titulo: { contains: buscar.trim(), mode: "insensitive" } },
        { autor: { nombre: { contains: buscar.trim(), mode: "insensitive" } } },
        { tipo_lectura: { nombre: { contains: buscar.trim(), mode: 'insensitive' } } }
    ]
    //esta es una cosilla bien interesante: basicamente, Primsa lo genero cuando creo mi modelo. 
    //esto ayuda a que el editor autocomplete lso campos dentro del where

    if (titulo) { //hace lo mismo que sequelize con [Op.x cosa]
        where.titulo = {
            contains: titulo.trim(),
            mode: "insensitive"
            //contains es para decirle que lo que busca debe contener o incluir el campo buscar
            //el modo fue lo que me ayudo en la funcion de obtenerPorCoincidencia, 
            // y es que permite que a la busqueda le de igual si esta en mayuscula o en minuscula, 
            // es insensible a la capitalizacion de las letras
        }
    }

    // Ahora si conectamos este filtro, que ya estaba planeado aqui arriba.
    if (autor) {
        where.autor = {
            nombre: {
                contains: autor.trim(),
                mode: "insensitive"
            }
        }
    }

    if (categoria_id !== undefined) {
        where.categoria_id = categoria_id
    }

    if (tipo_lectura_nombre || tipo_lectura_codigo) {
        where.tipo_lectura = {
            ...(tipo_lectura_nombre ? {
                nombre: { equals: tipo_lectura_nombre.trim(), mode: "insensitive" }
            } : {}),
            ...(tipo_lectura_codigo ? { codigo: tipo_lectura_codigo } : {})
        }
    } else if (tipo_lectura_id !== undefined) {
        where.tipo_lectura_id = tipo_lectura_id
    }

    if (estado !== undefined) {
        where.estado = estado
    }

    if (anio !== undefined) {
        where.anio = anio
    }

    if (anioMin !== undefined || anioMax !== undefined) {
        where.anio = {} //aplica la misma que en sequelize: primero se crea el objeto vacio y luego....
        if (anioMin !== undefined) {
            where.anio.gte = anioMin //graeter than equal
            //...aquim si hay un anio minimo desde el que se desea buscar, se agrega al bjeto
        }
        if (anioMax !== undefined) {
            where.anio.lte = anioMax //lower than equal
            //same thing...
        }
    }

    // Estas lecturas son independientes y no necesitan reservar una conexión para una transacción.
    const [libros, total] = await Promise.all([
        prisma.libro.findMany({ //libros
            where, //el objeto where que antes se lleno con todos los datos que queremos filtrar
            //  include: { autor: true }, 
            include: {
                autor: true, //para que incluya los datos del autor
                categoria: true, //de la categoria
                tipo_lectura: true //y ahora el tipo de lectura
            },
            orderBy: [
                { [ordenarPor]: orden }, //lo habiamos usado antes pero no sabia o recordaba como se llamaba. esto es una LLAVE CALCULADA. Javascript usa el valor des la variable como nombre de la propiedad. 
                //En este caso, como existe 'titulo', 'anio', o 'categoria_id'. Bastante util para evitar ifs que decidan el valor de la propieda
                { id: "asc" }],
            skip: (pagina - 1) * limite, //cuantos registros (libros en este caso) se va a saltar. En sequelize es el equivalente al offset
            take: limite, //take es el limit en sequelize, lo que nos dice de cuantos en cuantos traera los librosS
        }),
        prisma.libro.count({ where }),
    ])

    // findMany entrega un arreglo: formateamos cada libro y conservamos la paginacion.
    return { libros: librosFormateados(libros), total, pagina, limite };
}

export const obtenerResumenLibros = async () => {
    const [grupos, calificacion] = await Promise.all([
        prisma.libro.groupBy({ by: ["estado", "favorito"], _count: { _all: true } }),
        prisma.libro.aggregate({ where: { calificacion: { gt: 0 } }, _avg: { calificacion: true } }),
    ]);
    return {
        total: grupos.reduce((sum, g) => sum + g._count._all, 0),
        leyendo: grupos.filter(g => g.estado === "EN_CURSO").reduce((sum, g) => sum + g._count._all, 0),
        terminados: grupos.filter(g => g.estado === "TERMINADO").reduce((sum, g) => sum + g._count._all, 0),
        favoritos: grupos.filter(g => g.favorito).reduce((sum, g) => sum + g._count._all, 0),
        calificacionMedia: calificacion._avg.calificacion,
    };
};


export const obtenerLibroPOrId = async (id: number) => {

    const libro = await prisma.libro.findUnique({
        where: { id: id },
        include: {
            autor: {
                omit: {
                    id: true //peeeeerroooo jajaj esto lo intente sin saber si existia y si funciono jajajaj: un omit para la tabla que se esta agragando
                }
            },
            categoria: {
                omit: {
                    id: true
                }
            },
            tipo_lectura: {
                omit: {
                    id: true
                }
            }
        }
    })

    if (!libro) {
        throw new ErrorNoEncontrado("No se encontro el libro buscado.")
    }

    return librosDTO(libro)
}

const obtenerLibrosPorCoincidencia = async (
    titulo: string,
    anio: number,
    autor_id: number,
) => {

    const libros = await prisma.libro.findFirst({
        where: {
            titulo: { equals: titulo.trim(), mode: "insensitive" },
            anio: anio,
            autor_id: autor_id
        }
    })

    return libros

}

// Los días de seguimiento usan la zona de la biblioteca; los timestamps los maneja Prisma.
export function normalizarSeguimiento(
    datos: DatosCrearLibro,
    anterior?: { estado: string; inicio_lectura: string | null; fin_lectura: string | null },
    ahora = new Date(),
) {
    const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guatemala", year: "numeric", month: "2-digit", day: "2-digit" }).format(ahora);
    const resultado = { ...datos, estado: datos.estado ?? "PENDIENTE" };
    const cambioEstado = !anterior || resultado.estado !== anterior.estado;
    if (resultado.estado === "PENDIENTE") {
        resultado.inicio_lectura = null;
        resultado.fin_lectura = null;
    } else if (resultado.estado === "EN_CURSO") {
        resultado.inicio_lectura ??= hoy;
        resultado.fin_lectura = null;
    } else if (resultado.estado === "TERMINADO") {
        resultado.inicio_lectura ??= resultado.fin_lectura ?? hoy;
        resultado.fin_lectura ??= hoy;
    } else if (resultado.estado === "ABANDONADO" && cambioEstado) {
        resultado.fin_lectura = null;
    }
    return crearLibroSchema.parse(resultado);
}

const fechasParaPrisma = (datos: DatosCrearLibro) => ({
    titulo: datos.titulo, anio: datos.anio, descripcion: datos.descripcion ?? null,
    autor_id: datos.autor_id, categoria_id: datos.categoria_id, tipo_lectura_id: datos.tipo_lectura_id,
    estado: datos.estado ?? "PENDIENTE", calificacion: datos.calificacion ?? null,
    pagina_actual: datos.pagina_actual ?? null, segundo_actual: datos.segundo_actual ?? null,
    resena: datos.resena ?? null, portada_url: datos.portada_url ?? null, favorito: datos.favorito ?? false,
    inicio_lectura: datos.inicio_lectura ? new Date(datos.inicio_lectura + "T00:00:00.000Z") : null,
    fin_lectura: datos.fin_lectura ? new Date(datos.fin_lectura + "T00:00:00.000Z") : null,
});

async function prepararLibro(datos: DatosCrearLibro, anterior?: Parameters<typeof normalizarSeguimiento>[1]) {
    const validado = normalizarSeguimiento(crearLibroSchema.parse(datos), anterior);
    const tipo = await comprobarRelaciones(validado.autor_id, validado.categoria_id, validado.tipo_lectura_id);
    // Al cambiar de formato, se limpia el progreso de la unidad que deja de aplicar.
    if (tipo?.codigo === "AUDIOLIBRO") validado.pagina_actual = null;
    else validado.segundo_actual = null;
    return validado;
}

export const crearLibro = async (datos: DatosCrearLibro) => {
    const validado = await prepararLibro(datos);
    if (await obtenerLibrosPorCoincidencia(validado.titulo, validado.anio, validado.autor_id)) {
        throw new ErrorDuplicado("Ya existe un libro con ese título, autor y año de publicación.");
    }
    return prisma.libro.create({ data: fechasParaPrisma(validado) });
};

export const actualizarLibro = async (id: number, datos: DatosActualizarLibro) => {
    const cambios = actualizarLibroSchema.parse(datos);
    const anterior = await obtenerLibroPOrId(id);
    const combinado = {
        titulo: anterior.titulo, anio: anterior.anio, descripcion: anterior.descripcion ?? null,
        autor_id: anterior.autor_id, categoria_id: anterior.categoria_id, tipo_lectura_id: anterior.tipo_lectura_id,
        estado: anterior.estado as DatosCrearLibro["estado"], inicio_lectura: anterior.inicio_lectura, fin_lectura: anterior.fin_lectura,
        calificacion: anterior.calificacion, pagina_actual: anterior.pagina_actual, segundo_actual: anterior.segundo_actual ?? null,
        resena: anterior.resena ?? null, portada_url: anterior.portada_url ?? null, favorito: anterior.favorito,
        ...cambios,
    };
    const validado = await prepararLibro(crearLibroSchema.parse(combinado), anterior);
    const existe = await obtenerLibrosPorCoincidencia(validado.titulo, validado.anio, validado.autor_id);
    if (existe && existe.id !== id) throw new ErrorDuplicado("Ya existe un libro con ese título, autor y año de publicación.");
    return prisma.libro.update({ where: { id }, data: fechasParaPrisma(validado) });
};

export const eliminarLibro = async (id: number) => {
    await obtenerLibroPOrId(id);
    return prisma.libro.delete({ where: { id } });
};

export const marcarFavoritoLibro = async (id: number) => {
    const libro = await obtenerLibroPOrId(id);
    return prisma.libro.update({ where: { id }, data: { favorito: !libro.favorito } });
};
