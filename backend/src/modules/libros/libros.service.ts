import { Prisma, type EstadoLectura } from "../../../generated/prisma/client.js"
import { prisma } from "../../lib/prisma.js"
import { ErrorDuplicado, ErrorNoEncontrado, IdMalFormado } from "../../utils/erroresPersonalizados.js"
import { librosDTO, librosFormateados } from "./libros.dto.js"
import type { SeguimientoLibro, DatosCrearLibro, FiltrosLibros } from "./libros.types.js"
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

    if (tipo_lectura_id !== undefined) {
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
    const [libros, total, grupos, calificacion] = await Promise.all([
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
        prisma.libro.groupBy({ by: ["estado", "favorito"], _count: { _all: true } }),
        prisma.libro.aggregate({ where: { calificacion: { gt: 0 } }, _avg: { calificacion: true } }),
    ])

    // findMany entrega un arreglo: formateamos cada libro y conservamos la paginacion.
    return {
        libros: librosFormateados(libros), total, pagina, limite,
        resumen: {
            total: grupos.reduce((sum, g) => sum + g._count._all, 0),
            leyendo: grupos.filter(g => g.estado === "EN_CURSO").reduce((sum, g) => sum + g._count._all, 0),
            terminados: grupos.filter(g => g.estado === "TERMINADO").reduce((sum, g) => sum + g._count._all, 0),
            favoritos: grupos.filter(g => g.favorito).reduce((sum, g) => sum + g._count._all, 0),
            calificacionMedia: calificacion._avg.calificacion,
        },
    } //va a retornar los libros encontrados, el total encontrado, la pagina donde se esta y el limite que maneja
}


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
                    codigo: true,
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

export const crearLibro = async (
    datos: DatosCrearLibro
) => {

    const {
        titulo,
        anio,
        descripcion,
        autor_id,
        categoria_id,
        tipo_lectura_id,
        estado,
        inicio_lectura,
        fin_lectura,
        calificacion,
        pagina_actual,
        segundo_actual,
        resena,
        portada_url,
    } = datos


    if (tipo_lectura_id == null) {
        throw new IdMalFormado("El tipo de lectura es obligatorio para crear un libro.")
    }

    const tituloLimpio: string = titulo.trim()
    const descripcionLimpia = descripcion === null ? null : descripcion?.trim()

    const existe = await obtenerLibrosPorCoincidencia(tituloLimpio, anio, autor_id)

    if (existe) {
        throw new ErrorDuplicado("Ya existe un libro con ese titulo, autor y año de publicacion.")
    }

    await comprobarRelaciones(autor_id, categoria_id, tipo_lectura_id)

    const nuevoLibro = await prisma.libro.create({
        data: {
            titulo: tituloLimpio,
            anio,
            descripcion: descripcionLimpia,
            autor_id,
            categoria_id,
            tipo_lectura_id,
            estado: estado ?? "PENDIENTE",
            inicio_lectura: inicio_lectura ?? null,
            fin_lectura: fin_lectura ?? null,
            calificacion: calificacion ?? null,
            pagina_actual: pagina_actual ?? null,
            segundo_actual: segundo_actual ?? null,
            resena: resena ?? null,
            portada_url: portada_url ?? null
        }
    })

    return nuevoLibro
}

export const actualizarLibro = async (
    id: number,
    titulo: string,
    anio: number,
    descripcion: string | null,
    autor_id: number,
    categoria_id: number,
    seguimiento: SeguimientoLibro = {}
) => {
    const libroAEditarID = await obtenerLibroPOrId(id)

    if (libroAEditarID === null) {
        throw new ErrorNoEncontrado("No se encontro el libro que quieres editar")
    }

    const existe = await obtenerLibrosPorCoincidencia(titulo.trim(), anio, autor_id)


    if (existe && existe.id !== id) {
        throw new ErrorDuplicado("Ya existe un libro con ese titulo, autor y año de publicacion.")
    }

    const tituloLimpio: string = titulo.trim()
    const descripcionLimpia = descripcion === null ? null : descripcion?.trim()

    const tipoLecturaId =
        seguimiento.tipo_lectura_id === undefined
            ? libroAEditarID.tipo_lectura_id
            : seguimiento.tipo_lectura_id

    await comprobarRelaciones(autor_id, categoria_id, tipoLecturaId)

    const libroEditado = await prisma.libro.update({
        where: { id: id },
        data: {
            titulo: tituloLimpio,
            anio: anio,
            descripcion: descripcionLimpia,
            autor_id: autor_id,
            categoria_id: categoria_id,
            ...seguimiento
        }
    })

    return libroEditado
}



export const eliminarLibro = async (id: number) => {

    const libroEliminar = await obtenerLibroPOrId(id)

    if (libroEliminar === null) {
        throw new ErrorNoEncontrado("No se encontró el libro que desea eliminar.")
    }

    const libroEliminado = await prisma.libro.delete({
        where: { id: id }
    })

    return libroEliminado

}


//tuve que crear un  nuevo enpoint por la cuestion del favorito, ya que para haberlo planeado bien, no pense en esto.

export const marcarFavoritoLibro = async (id: number) => {
    const buscarLibro = await obtenerLibroPOrId(id)

    if (buscarLibro === null) {
        throw new ErrorNoEncontrado("No se encontró el libro que desea marcar o desmarcar como favorito.")
    }

    const libroFavorito = await prisma.libro.update({
        where: {id: id},
        data: {
            favorito: !buscarLibro.favorito
        }
    })

    return libroFavorito
}
