// Quantidade de aulas em cada turno (máximo 10).
export const TURNOS: Record<string, number> = { "Manhã": 6, "Tarde": 6 };

export function hoje(): string {
  const d = new Date();
  const dois = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}
