import { baseApi } from "@/api/api";
import type { ApiResponse, Categoria, Pagina } from "@/api/api.types";

type CategoriaBody = { nombre: string };
type NestedResponse<T> = ApiResponse<{ data: T }>;

export const CategoriesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<Categoria[], void>({
      query: () => ({ url: "/categories/all", params: { todos: true } }),
      transformResponse: (response: ApiResponse<Pagina<Categoria>>) => response.data.data,
      providesTags: ["Categories"],
    }),
    getCategory: builder.query<Categoria, number>({
      query: (id) => `/categories/${id}`,
      transformResponse: (response: NestedResponse<Categoria>) => response.data.data,
      providesTags: ["Categories"],
    }),
    createCategory: builder.mutation<Categoria, CategoriaBody>({
      query: (body) => ({ url: "/categories/new", method: "POST", body }),
      transformResponse: (response: NestedResponse<Categoria>) => response.data.data,
      invalidatesTags: ["Categories"],
    }),
    updateCategory: builder.mutation<Categoria, { id: number; body: CategoriaBody }>({
      query: ({ id, body }) => ({ url: `/categories/update/${id}`, method: "PUT", body }),
      transformResponse: (response: NestedResponse<Categoria>) => response.data.data,
      invalidatesTags: ["Categories", "Books"],
    }),
    deleteCategory: builder.mutation<Categoria, number>({
      query: (id) => ({ url: `/categories/delete/${id}`, method: "DELETE" }),
      transformResponse: (response: NestedResponse<Categoria>) => response.data.data,
      invalidatesTags: ["Categories"],
    }),
  }),
});

export const {
  useGetCategoriesQuery, useGetCategoryQuery, useCreateCategoryMutation,
  useUpdateCategoryMutation, useDeleteCategoryMutation,
} = CategoriesApi;
