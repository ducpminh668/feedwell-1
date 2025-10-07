import { IsString, MinLength } from 'class-validator';

export class JoinTeamDto {
  @IsString()
  @MinLength(6)
  code: string;
}
