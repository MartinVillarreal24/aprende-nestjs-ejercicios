import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Exercise: complete the entity. Besides the id it needs:
//   titulo     text, required
//   hecha      boolean, false by default
//   creadaEn   date filled in automatically when saving (CreateDateColumn)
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
