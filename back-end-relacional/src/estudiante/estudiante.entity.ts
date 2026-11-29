import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('usuario')
export class Estudiante {
  @PrimaryColumn({ name: 'Correo', type: 'varchar', length: 100 })
  Correo: string;

  @Column({ name: 'Nombre', type: 'varchar', length: 100 })
  Nombre: string;

  @Column({ name: 'Contrasena', type: 'varchar', length: 255 })
  Contrasena: string;

  @Column({ name: 'Generacion', type: 'int', nullable: true })
  Generacion: number | null;
}