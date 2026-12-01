export function apiErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = error.data;
    if (typeof data === "object" && data !== null && "message" in data && typeof data.message === "string") {
      return data.message;
    }
  }
  if (error instanceof Error) return error.message;
  return "No se pudo completar la solicitud. Inténtalo de nuevo.";
}
