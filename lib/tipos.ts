export type Perfil = { id: string; nome: string; ativo: boolean; admin: boolean };
export type Recurso = { id: string; nome: string; total: number; ordem: number };
export type Reserva = {
  id: number;
  data: string;
  turno: string;
  aula: number;
  recurso: string;
  serie: string | null;
  professor: string;
  turma: string;
  quantidade: number;
};
export type Selecao = { recurso: Recurso; aula: number; livres: number };
