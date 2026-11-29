import { IsNumber, IsOptional, IsString } from 'class-validator';

export class PatchClaseDto {
  @IsOptional()
  @IsString()
  codigo?: string;

  @IsOptional()
  @IsString()
  asignatura?: string;

  @IsOptional()
  @IsNumber()
  seccion?: number;

  @IsOptional()
  @IsString()
  profesor?: string;

  @IsOptional()
  @IsString()
  dia?: string;

  @IsOptional()
  @IsString()
  inicio?: string;

  @IsOptional()
  @IsString()
  fin?: string;

  @IsOptional()
  @IsString()
  sede?: string;

  @IsOptional()
  @IsString()
  salaId?: string;
}
