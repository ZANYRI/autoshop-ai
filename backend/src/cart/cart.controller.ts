import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { IsNumber, Min, IsOptional } from 'class-validator';

class AddToCartDto {
  @IsNumber()
  productId: number;

  @IsNumber()
  @Min(1)
  @IsOptional()
  quantity?: number;
}

class UpdateQuantityDto {
  @IsNumber()
  @Min(0)
  quantity: number;
}

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  async getCart(@Request() req) {
    return this.cartService.getCart(req.user.id);
  }

  @Post('items')
  async addItem(@Request() req, @Body() dto: AddToCartDto) {
    return this.cartService.addItem(req.user.id, dto.productId, dto.quantity || 1);
  }

  @Patch('items/:id')
  async updateQuantity(
    @Request() req,
    @Param('id') id: string,
    @Body() dto: UpdateQuantityDto,
  ) {
    return this.cartService.updateItemQuantity(req.user.id, +id, dto.quantity);
  }

  @Delete('items/:id')
  async removeItem(@Request() req, @Param('id') id: string) {
    return this.cartService.removeItem(req.user.id, +id);
  }

  @Delete()
  async clearCart(@Request() req) {
    return this.cartService.clearCart(req.user.id);
  }
}