import { baseApi } from "@/api/api";
import type { ApiResponse, Autor, Pagina } from "@/api/api.types";

type AutorBody = { nombre: string; descripcion?: string | null };
type NestedResponse<T> = ApiResponse<{ data: T }>;

export const AuthorsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getAuthors: builder.query<Autor[], void>({
            query: () => ({ url: "/authors/all", params: { todos: true } }),
            transformResponse: (response: ApiResponse<Pagina<Autor>>) => response.data.data,
            providesTags: ["Authors"],
        }),
        getAuthor: builder.query<Autor, number>({
            query: (id) => `/authors/${id}`,
            transformResponse: (response: NestedResponse<Autor>) => response.data.data,
            providesTags: ["Authors"],
        }),
        createAuthor: builder.mutation<Autor, AutorBody>({
            query: (body) => ({ url: "/authors/new", method: "POST", body }),
            transformResponse: (response: NestedResponse<Autor>) => response.data.data,
            invalidatesTags: ["Authors"],
        }),
        updateAuthor: builder.mutation<Autor, { id: number; body: AutorBody }>({
            query: ({ id, body }) => ({ url: `/authors/update/${id}`, method: "PUT", body }),
            transformResponse: (response: NestedResponse<Autor>) => response.data.data,
            invalidatesTags: ["Authors", "Books"],
        }),
        deleteAuthor: builder.mutation<Autor, number>({
            query: (id) => ({ url: `/authors/delete/${id}`, method: "DELETE" }),
            transformResponse: (response: NestedResponse<Autor>) => response.data.data,
            invalidatesTags: ["Authors"],
        }),
    }),
});

export const {
    useGetAuthorsQuery,
    useGetAuthorQuery,
    useCreateAuthorMutation,
    useUpdateAuthorMutation,
    useDeleteAuthorMutation
} = AuthorsApi;
