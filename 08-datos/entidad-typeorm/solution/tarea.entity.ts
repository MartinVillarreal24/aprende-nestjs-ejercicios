import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Completa la entidad. Además del id necesita:
//   titulo     texto, obligatorio
//   hecha      booleano que vale false por defecto
//   creadaEn   fecha que se rellena sola al guardar (CreateDateColumn)
@Entity('tareas')
export class Tarea {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  titulo: string;

  @Column({ default: false })
  hecha: boolean;

  @CreateDateColumn()
  creadaEn: Date;
}
