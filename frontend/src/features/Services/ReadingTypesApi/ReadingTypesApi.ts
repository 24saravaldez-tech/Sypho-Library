import { baseApi } from "@/api/api";
import type { ApiResponse, TipoLectura } from "@/api/api.types";

export const ReadingTypesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getReadingTypes: builder.query<TipoLectura[], void>({
      query: () => "/reading-types",
      transformResponse: (response: ApiResponse<TipoLectura[]>) => response.data,
    }),
  }),
});
export const { useGetReadingTypesQuery } = ReadingTypesApi;
