import { IsNotEmpty, IsNumber, IsOptional, IsString, IsInt } from 'class-validator';

export class CreateCarBrandDto {
  @IsNotEmpty()
  @IsString()
  name: string;
}

export class CreateCarModelDto {
  @IsNotEmpty()
  @IsNumber()
  brandId: number;

  @IsNotEmpty()
  @IsString()
  name: string;
}

export class CreateCarModificationDto {
  @IsNotEmpty()
  @IsNumber()
  modelId: number;

  @IsNotEmpty()
  @IsInt()
  yearFrom: number;

  @IsOptional()
  @IsInt()
  yearTo?: number;

  @IsOptional()
  @IsString()
  engineType?: string;
}
