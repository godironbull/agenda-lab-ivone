// Quantidade de aulas em cada turno (máximo 10).
export const TURNOS: Record<string, number> = { "Manhã": 6, "Tarde": 6 };

// Sem turma informada, o que aparece no lugar é o nome do professor.
export function turmaOuProfessor(turma: string, professor: string): string {
  return turma === "Sem turma" ? professor : turma;
}

export function hoje(): string {
  const d = new Date();
  const dois = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}

function paraData(iso: string): Date {
  const [ano, mes, dia] = iso.split("-").map(Number);
  return new Date(ano, mes - 1, dia);
}

function paraIso(d: Date): string {
  const dois = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}

export function somarDias(iso: string, dias: number): string {
  const d = paraData(iso);
  d.setDate(d.getDate() + dias);
  return paraIso(d);
}

// Segunda-feira da semana da data informada.
export function inicioDaSemana(iso: string): string {
  return somarDias(iso, -((paraData(iso).getDay() + 6) % 7));
}

export function nomeDoDia(iso: string): string {
  return ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"][paraData(iso).getDay()];
}

export function diaMes(iso: string): string {
  return iso.split("-").slice(1).reverse().join("/");
}
