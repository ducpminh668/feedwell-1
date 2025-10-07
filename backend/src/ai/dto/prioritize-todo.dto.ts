import { IsUUID } from 'class-validator';

export class PrioritizeTodoDto {
  @IsUUID()
  todoId: string;
}
