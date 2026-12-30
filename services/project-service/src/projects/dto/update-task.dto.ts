import { IsBoolean, IsDateString, IsOptional } from 'class-validator';

export class UpdateTaskDto {
  @IsOptional()
  @IsBoolean()
  completed?: boolean;

  @IsOptional()
  @IsDateString({ strict: true })
  dueDate?: string | null;
}
