import { IsUUID, IsOptional } from 'class-validator';

export class AssignTodoDto {
  @IsOptional()
  @IsUUID()
  assigneeId?: string;
}
