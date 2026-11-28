/** Compara nombres sin distinguir acentos, mayúsculas o espacios repetidos. */
export function normalizeName(value: string) {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

export function readingCount(count: number) {
  return `${count} ${count === 1 ? "lectura" : "lecturas"}`;
}
