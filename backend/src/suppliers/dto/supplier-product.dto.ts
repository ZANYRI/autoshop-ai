import { IsNotEmpty, IsNumber, IsOptional, IsString, IsDecimal } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSupplierProductDto {
  @IsNotEmpty()
  @IsNumber()
  supplierId: number;

  @IsNotEmpty()
  @IsNumber()
  productId: number;

  @IsOptional()
  @IsString()
  externalProductId?: string;

  @IsOptional()
  @Type(() => Number)
  price?: number;

  @IsOptional()
  @IsNumber()
  stockQuantity?: number;
}
