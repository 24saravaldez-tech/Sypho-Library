import { baseApi } from "@/api/api";
import type { ApiResponse, DatosLibro, Libro, ListarLibros, RegistroLibro, FiltrosLibros, PaginaLibros } from "@/api/api.types";

export const BooksApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getAllBooks: builder.query<PaginaLibros, FiltrosLibros | void>({
            query: (filtros = {}) => ({
                url: "/books/all",
                params: { pagina: 1, limite: 10, ...filtros },
            }),
            transformResponse: (response: ListarLibros) => response.data,
            providesTags: ["Books"],
        }),
        uploadBookCover: builder.mutation<string, File>({
            query: (file) => ({
                url: "/books/cover", method: "POST", body: file,
                headers: { "Content-Type": file.type },
            }),
            transformResponse: (response: ApiResponse<{ url: string }>) => response.data.url,
        }),
        getOneBook: builder.query<Libro, string>({
            query: (id) => `/books/${id}`,
            transformResponse: (response: ApiResponse<Libro>) => response.data,
            providesTags: ["Books"],
        }),
        createBook: builder.mutation<RegistroLibro, DatosLibro>({
            query: (body) => ({ url: "/books/new", method: "POST", body }),
            transformResponse: (response: ApiResponse<RegistroLibro>) => response.data,
            invalidatesTags: ["Books", "Authors", "Categories"],
        }),
        updateBook: builder.mutation<RegistroLibro, { id: number; body: DatosLibro }>({
            query: ({ id, body }) => ({ url: `/books/update/${id}`, method: "PUT", body }),
            transformResponse: (response: ApiResponse<RegistroLibro>) => response.data,
            invalidatesTags: ["Books", "Authors", "Categories"],
        }),
        toggleBookFavorite: builder.mutation<RegistroLibro, number>({
            query: (id) => ({ url: `/books/favorite/${id}`, method: "PATCH" }),
            transformResponse: (response: ApiResponse<RegistroLibro>) => response.data,
            invalidatesTags: ["Books"],
        }),
        deleteBook: builder.mutation<RegistroLibro, number>({
            query: (id) => ({ url: `/books/delete/${id}`, method: "DELETE" }),
            transformResponse: (response: ApiResponse<RegistroLibro>) => response.data,
            invalidatesTags: ["Books", "Authors", "Categories"],
        }),
    }),
});

export const {
    useUploadBookCoverMutation,
    useGetAllBooksQuery, 
    useGetOneBookQuery, 
    useCreateBookMutation,
    useUpdateBookMutation, 
    useToggleBookFavoriteMutation, 
    useDeleteBookMutation,
} = BooksApi;
