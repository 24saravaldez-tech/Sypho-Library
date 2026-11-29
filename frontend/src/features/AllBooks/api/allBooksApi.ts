import { baseApi } from "@/api/api";
import type { Libro, ListarLibros } from "@/api/api.types";

export const allBooksApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getAllBooks: builder.query<Libro[], void>({
            query: () => '/books/all',
            transformResponse: (response: ListarLibros) =>
               response.data.libros
            ,
            providesTags: ['AllBooks'],
        })
    })
})

export const { useGetAllBooksQuery } = allBooksApi
