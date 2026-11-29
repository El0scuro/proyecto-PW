import { IsNumber, IsOptional, IsString } from 'class-validator';

export class PatchSalaDto {
  @IsOptional()
  @IsString()
  numero?: string;

  @IsOptional()
  @IsNumber()
  piso?: number;

  @IsOptional()
  @IsString()
  edificio?: string;

  @IsOptional()
  @IsString()
  direccion?: string;
}
