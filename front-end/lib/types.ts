export type Role = 'estudiante' | 'secretaria' | 'administrador';

export interface Session {
  nombre: string;
  correo: string;
  rol: Role;
  generacion?: number | null;
  sede?: string;
  accessToken?: string;
}

export interface SecretaryAccount {
  nombre: string;
  correo: string;
  sede: string;
  rol: 'secretaria';
}

export interface Room {
  id: string;
  numero: string;
  piso: number;
  edificio: string;
  direccion: string;
}

export interface ClassBlock {
  id: string;
  codigo: string;
  asignatura: string;
  seccion: number;
  profesor: string;
  dia: string;
  inicio: string;
  fin: string;
  salaId: string;
  sede: string;
  sala: Room | null;
}

export interface RoomReportItem {
  edificio: string;
  numero: string;
  piso: number;
  clases: number;
  minutos: number;
}
