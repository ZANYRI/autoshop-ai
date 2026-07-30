import { IsNotEmpty, IsOptional, IsString, IsBoolean } from 'class-validator';

export class AddAddressDto {
  @IsNotEmpty()
  @IsString()
  city: string;

  @IsNotEmpty()
  @IsString()
  street: string;

  @IsNotEmpty()
  @IsString()
  house: string;

  @IsOptional()
  @IsString()
  apartment?: string;

  @IsNotEmpty()
  @IsString()
  postalCode: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}