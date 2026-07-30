import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateProductCompatibilityDto {
  @IsNotEmpty()
  @IsNumber()
  productId: number;

  @IsNotEmpty()
  @IsNumber()
  modificationId: number;
}

export class SearchCompatibleProductsDto {
  @IsNotEmpty()
  @IsNumber()
  modificationId: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsNumber()
  skip?: number;

  @IsOptional()
  @IsNumber()
  take?: number;
}
